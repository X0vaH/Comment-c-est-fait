// Tests hors ligne : node --test services/test.mjs. Les NIV sont fictifs, construits ici.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CAPACITIES, EPA, RECALLS_TC, TIRE } from "../creations/impreza-2013/model.mjs";
import { checkDigit, validateVin, vinPattern } from "./vin.mjs";
import { decodePattern } from "./vpic.mjs";
import { fileCache } from "./cache.mjs";
import { identify, matchConfigurations } from "./identify.mjs";
import { getRecalls, getSpec, getSpecs, loadConfigurations, loadSources } from "./specs.mjs";

const ID = "subaru-impreza-2013-sedan-fb20-cvt-ca";
const SERIAL = "000000";
const fakeVin = (head, plant) => {
  const draft = `${head}0${plant}${SERIAL}`;
  return `${head}${checkDigit(draft)}${plant}${SERIAL}`;
};
const VIN = fakeVin("JF1GJAA6", "DH");
const fixture = JSON.parse(readFileSync(new URL("fixtures/vpic-JF1GJAA6_DH.json", import.meta.url), "utf8"));
const raw = fixture.Results[0];
const fakeFetch = (urls, body = fixture) => async (url) => (urls.push(url), { ok: true, json: async () => body });
const memory = () => {
  const map = new Map();
  return { get: async (k) => map.get(k) ?? null, set: async (k, v) => void map.set(k, v) };
};

test("validation et chiffre de contrôle", () => {
  assert.equal(checkDigit("11111111111111111"), "1");
  assert.ok(validateVin("11111111111111111").valid);
  assert.ok(validateVin(` ${VIN.toLowerCase()} `).valid);
  assert.match(validateVin(VIN.slice(1)).error, /17/);
  for (const c of "IOQ") assert.match(validateVin(c + VIN.slice(1)).error, /interdit/);
  const wrong = VIN.slice(0, 8) + (VIN[8] === "1" ? "2" : "1") + VIN.slice(9);
  assert.match(validateVin(wrong).error, /contrôle/);
  assert.throws(() => vinPattern(wrong), (e) => !e.message.includes(wrong));
  assert.equal(vinPattern(VIN), "JF1GJAA6*DH");
});

test("l'URL ne contient jamais le numéro de série", async () => {
  const urls = [];
  await identify(VIN, { fetch: fakeFetch(urls) });
  assert.deepEqual(urls, ["https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/JF1GJAA6*DH?format=json"]);
  assert.ok(!urls[0].includes(SERIAL));
  await assert.rejects(decodePattern(VIN, { fetch: fakeFetch(urls) }), /Motif/);
  assert.equal(urls.length, 1);
});

test("cache : un an, mémoire et fichier, échecs non gardés", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vin-"));
  try {
    for (const cache of [memory(), fileCache(dir)]) {
      const urls = [];
      const at = (t) => decodePattern("JF1GJAA6*DH", { cache, fetch: fakeFetch(urls), now: () => t });
      await at(0);
      assert.equal((await at(364 * 864e5)).Make, "SUBARU");
      assert.equal(urls.length, 1);
      await at(366 * 864e5);
      assert.equal(urls.length, 2);
    }
    assert.deepEqual(readdirSync(dir), ["JF1GJAA6_DH.json"]);
    assert.ok(!readFileSync(join(dir, "JF1GJAA6_DH.json"), "utf8").includes(VIN));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const cache = memory();
  await decodePattern("ZZZZZZZZ*DZ", { cache, fetch: fakeFetch([], { Results: [{ Make: "" }] }) });
  assert.equal(await cache.get("ZZZZZZZZ*DZ"), null);
});

test("erreurs claires", async () => {
  const call = (fetch, timeoutMs) => decodePattern("JF1GJAA6*DH", { fetch, timeoutMs });
  await assert.rejects(call(async () => ({ ok: false, status: 503 })), /HTTP 503/);
  await assert.rejects(call(fakeFetch([], {})), /sans résultat/);
  const hang = (_url, { signal }) =>
    new Promise((resolve, reject) => {
      const keep = setTimeout(resolve, 1000);
      signal.addEventListener("abort", () => (clearTimeout(keep), reject(signal.reason)));
    });
  await assert.rejects(call(hang, 10), /aucune réponse après 10 ms/);
});

test("association et statuts", async () => {
  const configurations = loadConfigurations();
  const run = (patch, list = configurations) =>
    identify(VIN, { configurations: list, fetch: fakeFetch([], { Results: [{ ...raw, ...patch }] }) });
  assert.deepEqual(await run({}), {
    pattern: "JF1GJAA6*DH",
    decoded: { make: "SUBARU", model: "Impreza", year: 2013 },
    status: "complete",
    candidates: [ID],
  });
  for (const patch of [{ ModelYear: "2014" }, { BodyClass: "Wagon" }, { TransmissionStyle: "Manual/Standard" }, { DisplacementL: "2.5" }, { DriveType: "FWD/Front-Wheel Drive" }]) {
    assert.deepEqual(matchConfigurations({ ...raw, ...patch }, configurations), [], JSON.stringify(patch));
  }
  assert.equal((await run({ ModelYear: "2014" })).status, "no_specs");
  assert.equal((await run({ Make: "" })).status, "unknown");
  assert.equal((await run({}, [{ ...configurations[0], drawing: null }])).status, "no_drawing");
  assert.equal((await run({}, [{ ...configurations[0], id: "sans-fiche" }])).status, "no_specs");
});

test("règles du contrat sur data/", () => {
  const sources = loadSources();
  const date = /^\d{4}-\d{2}-\d{2}$/;
  for (const s of Object.values(sources)) {
    assert.ok(["constructeur", "gouvernement", "tierce"].includes(s.type));
    assert.match(s.consulted_on, date);
  }
  for (const c of loadConfigurations()) {
    const specs = getSpecs(c.id);
    assert.equal(new Set(specs.map((s) => s.key)).size, specs.length, "clés uniques");
    for (const s of specs) {
      assert.ok(["constructeur", "source tierce", "à confirmer", "indisponible"].includes(s.confidence), s.key);
      assert.equal(s.value === null, s.confidence === "indisponible", s.key);
      if (s.value !== null) assert.ok(sources[s.source_id] && date.test(s.verified_on), s.key);
      for (const [k, v] of Object.entries(s.applies_to)) assert.equal(v, c[k], `${s.key} : ${k}`);
      if (s.source_id === "mitchell1-capacities") assert.notEqual(s.confidence, "constructeur");
    }
  }
});

test("data/ concorde avec model.mjs", () => {
  const value = (key) => getSpec(ID, key).value;
  const number = (text) => Number(text.match(/^[\d,]+/)[0].replace(",", "."));
  const capacities = {
    "engine_oil.capacity_with_filter": "oilWithFilter",
    "engine_oil.capacity_without_filter": "oilWithoutFilter",
    "engine_oil.capacity_total": "oilTotal",
    "coolant.capacity": "coolantCvt",
    "cvt_fluid.capacity": "cvtFluid",
    "front_differential.capacity": "frontDiff",
    "rear_differential.capacity": "rearDiff",
    "ac.refrigerant_charge": "refrigerant",
    "fuel_tank.capacity": "fuel",
  };
  for (const [key, name] of Object.entries(capacities)) {
    assert.equal(value(key), number(CAPACITIES[name]), key);
    assert.ok(CAPACITIES[name].includes(` ${getSpec(ID, key).unit}`), key);
  }
  assert.equal(value("brake_fluid.type"), CAPACITIES.brakeFluid);
  assert.equal(value("tire.size"), TIRE.size);
  assert.equal(value("fuel.type"), EPA.fuel);
  for (const [k, v] of Object.entries(EPA.mpg)) assert.equal(value(`fuel_economy.${k}`), v);
  assert.equal(getSpecs(ID).some((s) => s.key.startsWith("manual")), false);
  assert.deepEqual(getRecalls(ID).map(({ number, date, system, fr }) => ({ number, date, system, fr })), RECALLS_TC);
});

test("la CLI n'affiche jamais le NIV", () => {
  const cli = fileURLToPath(new URL("cli.mjs", import.meta.url));
  const out = spawnSync(process.execPath, [cli, `${VIN}9`], { encoding: "utf8" });
  assert.equal(out.status, 1);
  assert.ok(!`${out.stdout}${out.stderr}`.includes(SERIAL));
});
