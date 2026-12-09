// Tests hors ligne : node --test mcp/test.mjs. Le NIV est fictif, construit ici ; fetch est bloqué dans le serveur.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { fileCache } from "../services/cache.mjs";
import { checkDigit } from "../services/vin.mjs";

const ID = "subaru-impreza-2013-sedan-fb20-cvt-ca";
const SERIAL = "000000";
const VIN = `JF1GJAA6${checkDigit(`JF1GJAA60DH${SERIAL}`)}DH${SERIAL}`;
const fixture = JSON.parse(readFileSync(new URL("../services/fixtures/vpic-JF1GJAA6_DH.json", import.meta.url), "utf8"));
const NO_NETWORK = "data:text/javascript,globalThis.fetch=async()=>{throw new Error('reseau interdit')}";

// Envoie les lignes, ferme stdin, rend les réponses indexées par id.
async function run(lines) {
  const dir = mkdtempSync(join(tmpdir(), "mcp-"));
  try {
    await fileCache(dir).set("JF1GJAA6*DH", { raw: fixture.Results[0], fetchedAt: Date.now() });
    const child = spawn(process.execPath, ["--import", NO_NETWORK, fileURLToPath(new URL("server.mjs", import.meta.url))], {
      env: { ...process.env, MYCAR_VIN_CACHE: dir },
      timeout: 10000,
    });
    let out = "";
    let err = "";
    child.stdout.setEncoding("utf8").on("data", (d) => (out += d));
    child.stderr.setEncoding("utf8").on("data", (d) => (err += d));
    child.stdin.end(lines.map((l) => (typeof l === "string" ? l : JSON.stringify(l))).join("\n") + "\n");
    const code = await new Promise((resolve) => child.on("close", resolve));
    assert.equal(code, 0);
    assert.equal(err, "");
    assert.deepEqual(readdirSync(dir), ["JF1GJAA6_DH.json"]);
    const messages = out.trim().split("\n").map((l) => JSON.parse(l));
    for (const m of messages) assert.equal(m.jsonrpc, "2.0");
    return { out, messages, byId: new Map(messages.map((m) => [m.id, m])) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const request = (id, method, params) => ({ jsonrpc: "2.0", id, method, params });
const call = (id, name, args) => request(id, "tools/call", { name, arguments: args });
const body = (m) => {
  assert.ok(!m.result.isError, m.result.content[0].text);
  return JSON.parse(m.result.content[0].text);
};

test("protocole", async () => {
  const { messages, byId } = await run([
    request(1, "initialize", { protocolVersion: "2025-03-26" }),
    { jsonrpc: "2.0", method: "notifications/initialized" },
    request(2, "ping"),
    request(3, "tools/list"),
    request(4, "inconnue"),
    call(5, "toString", {}),
    { id: 6, method: "ping" },
  ]);
  assert.equal(messages.length, 6);
  assert.equal(byId.get(1).result.protocolVersion, "2025-03-26");
  assert.deepEqual(byId.get(2).result, {});
  assert.deepEqual(byId.get(3).result.tools.map((t) => t.name), [
    "decode_vin", "get_vehicle_specs", "get_engine_specs", "get_fluid_capacities", "get_maintenance_schedule", "get_vehicle_components",
  ]);
  assert.equal(byId.get(4).error.code, -32601);
  assert.equal(byId.get(5).error.code, -32602);
  assert.equal(byId.get(6).error.code, -32600);
  const bad = await run(["{pas du json"]);
  assert.equal(bad.messages[0].error.code, -32700);
});

test("decode_vin ne répète jamais le NIV", async () => {
  const wrong = VIN.slice(0, 8) + (VIN[8] === "1" ? "2" : "1") + VIN.slice(9);
  const { out, byId } = await run([
    call(1, "decode_vin", { vin: VIN }),
    call(2, "decode_vin", { vin: "jf1gjaa6*dh" }),
    call(3, "decode_vin", { vin: wrong }),
    call(4, "decode_vin", { [VIN]: VIN }),
    call(5, VIN, {}),
    request(6, VIN),
    `{"vin":"${VIN}"`,
    call(7, "get_vehicle_specs", { configuration_id: VIN }),
    call(8, "get_vehicle_components", { configuration_id: ID, component_id: VIN }),
    call(9, "decode_vin", { vin: "ZZZZZZZZ*DZ" }),
  ]);
  assert.ok(!out.includes(SERIAL));
  for (const id of [1, 2]) {
    const result = body(byId.get(id));
    assert.equal(result.pattern, "JF1GJAA6*DH");
    assert.equal(result.status, "complete");
    assert.deepEqual(result.candidates, [ID]);
    assert.equal(result.decoded.make.value, "SUBARU");
    assert.equal(result.decoded.make.source.publisher, "NHTSA");
    assert.match(result.decoded.make.verified_on, /^\d{4}-\d{2}-\d{2}$/);
  }
  for (const id of [3, 4, 7, 8, 9]) assert.equal(byId.get(id).result.isError, true, String(id));
  assert.match(byId.get(9).result.content[0].text, /vPIC injoignable/);
});

test("spécifications : source, date, confiance ; absent = indisponible", async () => {
  const names = ["get_vehicle_specs", "get_engine_specs", "get_fluid_capacities", "get_maintenance_schedule"];
  const { byId } = await run([
    ...names.map((n, i) => call(i, n, { configuration_id: ID })),
    call(10, "get_vehicle_specs", { configuration_id: "../sources" }),
    call(11, "get_vehicle_specs", {}),
  ]);
  const [all, engine, fluids, maintenance] = names.map((_, i) => body(byId.get(i)).specs);
  for (const s of [...all, ...engine, ...fluids, ...maintenance]) {
    if (s.value === null) assert.equal(s.confidence, "indisponible", s.key);
    else assert.ok(s.source && s.verified_on && s.confidence !== "indisponible", s.key);
  }
  assert.ok(engine.every((s) => s.applies_to.engine === "FB20" && !s.key.startsWith("maintenance.")));
  assert.ok(fluids.some((s) => s.key === "brake_fluid.type") && !fluids.some((s) => s.key === "tire.size"));
  assert.ok(maintenance.length && maintenance.every((s) => s.value === null));
  assert.ok(body(byId.get(0)).recalls.every((r) => r.source));
  assert.equal(byId.get(10).result.isError, true);
  assert.equal(byId.get(11).result.isError, true);
});

test("get_vehicle_components", async () => {
  const args = (extra) => ({ configuration_id: ID, ...extra });
  const { byId } = await run([
    call(1, "get_vehicle_components", args()),
    call(2, "get_vehicle_components", args({ system: "engine" })),
    call(3, "get_vehicle_components", args({ component_id: "engmount" })),
    call(4, "get_vehicle_components", args({ system: "../../model" })),
  ]);
  const order = JSON.parse(readFileSync(new URL("../creations/impreza-2013/parts/_order.json", import.meta.url), "utf8"));
  assert.equal(body(byId.get(1)).components.length, order.length);
  assert.ok(body(byId.get(2)).components.every((p) => p.sys === "engine" && p.specs.length && p.confidence === "à confirmer"));
  const [mount] = body(byId.get(3)).components;
  for (const shop of Object.values(mount.shops)) assert.equal(shop.confidence === "indisponible", shop.price === null);
  assert.equal(byId.get(4).result.isError, true);
});
