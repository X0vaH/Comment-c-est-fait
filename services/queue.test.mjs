// File d'attente, hors ligne, dans une racine temporaire. NIV fictifs.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDigit, validateVin } from "./vin.mjs";

const REPO = fileURLToPath(new URL("..", import.meta.url));
const SERIAL = "987654";
const fakeVin = (head, plant) => `${head}${checkDigit(`${head}0${plant}${SERIAL}`)}${plant}${SERIAL}`;
const raw = JSON.parse(readFileSync(new URL("fixtures/vpic-JF1GJAA6_DH.json", import.meta.url), "utf8")).Results[0];

// Racine jetable : copie de la liste, des données et de la galerie ; le cache remplace vPIC.
function sandbox() {
  const root = mkdtempSync(join(tmpdir(), "queue-"));
  for (const path of ["data", "creations/creations.json", "src/page/gallery.css"]) cpSync(join(REPO, path), join(root, path), { recursive: true });
  const list = JSON.parse(readFileSync(join(root, "creations/creations.json"), "utf8")).filter((v) => v.statut === "publié" && !v.type);
  writeFileSync(join(root, "creations/creations.json"), JSON.stringify(list));
  for (const file of readdirSync(join(root, "data/configurations"))) {
    const c = JSON.parse(readFileSync(join(root, "data/configurations", file), "utf8"));
    if (!c.drawing) rmSync(join(root, "data/configurations", file));
  }
  mkdirSync(join(root, ".cache/vin"), { recursive: true });
  const decode = (pattern, patch) =>
    writeFileSync(join(root, ".cache/vin", `${pattern.replace("*", "_")}.json`), JSON.stringify({ raw: { ...raw, VIN: pattern, ...patch }, fetchedAt: Date.now() }));
  const add = (vin, args = []) => {
    const run = spawnSync(process.execPath, [join(REPO, "services/add.mjs"), ...args], { input: vin, encoding: "utf8", env: { ...process.env, MYCAR_ROOT: root } });
    return { code: run.status, out: run.stdout + run.stderr };
  };
  const json = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
  const files = () => readdirSync(root, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
  return { root, decode, add, json, files };
}

test("véhicule déjà construit : rien n'est écrit, les inconnues sont signalées", () => {
  const box = sandbox();
  try {
    box.decode("JF1GJAA6*DH", {});
    const before = box.files().map((f) => [f, readFileSync(f, "utf8")]);
    const { code, out } = box.add(fakeVin("JF1GJAA6", "DH"));
    assert.equal(code, 0, out);
    assert.match(out, /Déjà construit.*impreza-2013/);
    assert.match(out, /ne permet pas de déterminer.*rouage/);
    assert.deepEqual(box.files().map((f) => [f, readFileSync(f, "utf8")]), before);
  } finally {
    rmSync(box.root, { recursive: true, force: true });
  }
});

test("véhicule inconnu du site : mis en file sans rien deviner, puis complété", () => {
  const box = sandbox();
  try {
    box.decode("JF1GPAA6*E8", { ModelYear: "2014", BodyClass: "Wagon", TransmissionStyle: "", Trim: "" });
    const vin = fakeVin("JF1GPAA6", "E8");
    const first = box.add(vin);
    assert.equal(first.code, 0, first.out);
    assert.match(first.out, /Ajouté à la file/);
    assert.match(first.out, /transmission/);

    const [, queued] = box.json("creations/creations.json");
    assert.equal(queued.statut, "en préparation");
    assert.equal(queued.slug, "impreza-2014");
    const path = `data/configurations/${queued.configuration}.json`;
    assert.deepEqual(box.json(path), {
      id: "subaru-impreza-2014-wagon-2l", make: "Subaru", model: "Impreza", year: 2014,
      trim: null, body: "wagon", market: null, engine: null, displacement_l: 2, transmission: null, drive: null, drawing: null,
    });
    assert.match(readFileSync(join(box.root, "docs/index.html"), "utf8"), /Subaru Impreza 2014 familiale/);

    const second = box.add(vin, ["--transmission", "manual"]);
    assert.match(second.out, /Déjà dans la file/);
    assert.equal(box.json(path).transmission, "manual");
    assert.deepEqual(box.json(path).user_provided, ["transmission"]);
    assert.equal(box.json("creations/creations.json").length, 2);

    // Aucun NIV ni numéro de série, nulle part : fichiers, noms, cache, sorties.
    for (const text of [first.out, second.out, ...box.files(), ...box.files().map((f) => readFileSync(f, "utf8"))]) {
      assert.ok(!text.includes(vin) && !text.includes(SERIAL));
    }
    // Les fichiers de la file ne gardent pas non plus le motif.
    for (const file of [path, "creations/creations.json", "docs/index.html"]) {
      assert.ok(!readFileSync(join(box.root, file), "utf8").includes("JF1GPAA6"), file);
    }
  } finally {
    rmSync(box.root, { recursive: true, force: true });
  }
});

test("erreurs : jamais d'écho du NIV, rien d'écrit", () => {
  const box = sandbox();
  try {
    box.decode("JF1GJAA6*DH", {});
    box.decode("ZZZZZZZZ*DZ", { Make: "" });
    const vin = fakeVin("JF1GJAA6", "DH");
    const count = box.files().length;
    for (const [input, args] of [
      ["", [vin]], // NIV passé en argument : refusé
      [vin, ["--engine", vin]],
      [vin, ["--transmission", "manual", "--drive", vin]],
      [vin, ["--body", "wagon"]], // contredit vPIC
      [`${vin}9`, []],
      [fakeVin("ZZZZZZZZ", "DZ"), []],
    ]) {
      const { code, out } = box.add(input, args);
      assert.equal(code, 1, out);
      assert.ok(!out.includes(SERIAL), out);
    }
    assert.equal(box.files().length, count);
  } finally {
    rmSync(box.root, { recursive: true, force: true });
  }
});

test("aucun NIV dans les fichiers du dépôt", () => {
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: REPO, encoding: "utf8" }).split("\0");
  for (const file of files.filter((f) => f && !/\.(png|jpg)$/.test(f))) {
    let text;
    try {
      text = readFileSync(join(REPO, file), "utf8");
    } catch (e) {
      if (e.code === "ENOENT") continue; // supprimé mais pas encore committé
      throw e;
    }
    // 17 caractères, fin numérique et chiffre de contrôle valide ; les suites d'un même chiffre sont fictives.
    const found = (text.match(/\b[A-HJ-NPR-Z0-9]{12}\d{5}\b/g) ?? []).filter((v) => validateVin(v).valid && !/^(.)\1+$/.test(v));
    assert.equal(found.length, 0, `NIV possible dans ${file}`);
  }
});
