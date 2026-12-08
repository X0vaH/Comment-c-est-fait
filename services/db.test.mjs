// Usage : TEST_DATABASE_URL=postgres://...@localhost:PORT/... node --test services/db.test.mjs
// Base LOCALE jetable seulement (npx prisma dev). DATABASE_URL et .env ne sont jamais utilisés. NIV fictifs.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const url = process.env.TEST_DATABASE_URL ?? "";
const parsed = URL.canParse(url) ? new URL(url) : null;
// Le paramètre ?host= de pg remplacerait l'hôte de l'URL : refusé.
if (!parsed || !/^postgres(ql)?:$/.test(parsed.protocol) || !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) || parsed.searchParams.has("host")) {
  throw new Error("Refusé : TEST_DATABASE_URL doit désigner une base PostgreSQL locale.");
}
const ORIGIN = "http://localhost:3000";
Object.assign(process.env, { DATABASE_URL: url, BETTER_AUTH_URL: ORIGIN, BETTER_AUTH_SECRET: randomBytes(32).toString("hex") });

const root = fileURLToPath(new URL("../", import.meta.url));
const cli = createRequire(import.meta.url).resolve("prisma/build/index.js");
execFileSync(process.execPath, [cli, "migrate", "deploy"], { cwd: root, stdio: "pipe" });

const { db } = await import("./db.mjs");
const { seed, readData } = await import("../prisma/seed.mjs");
const { prismaCache } = await import("./prisma-cache.mjs");
const vehicles = await import("./vehicles.mjs");
const { checkDigit } = await import("./vin.mjs");
const api = {};
for (const name of ["auth", "vehicles", "vin", "specs"]) api[name] = (await import(`../api/${name}.mjs`)).default.fetch;

const prisma = db();
const ID = "subaru-impreza-2013-sedan-fb20-cvt-ca";
const SERIAL = "000000";
const VIN = `JF1GJAA6${checkDigit(`JF1GJAA60DH${SERIAL}`)}DH${SERIAL}`;
const fixture = JSON.parse(readFileSync(new URL("fixtures/vpic-JF1GJAA6_DH.json", import.meta.url), "utf8"));
const run = randomBytes(6).toString("hex");
const emails = [`a-${run}@example.test`, `b-${run}@example.test`];
const password = "mot-de-passe-fictif";

function call(name, path, { method = "GET", cookie, body, origin = ORIGIN, ip = "203.0.113.1" } = {}) {
  const headers = { "x-forwarded-for": ip };
  if (origin) headers.origin = origin;
  if (cookie) headers.cookie = cookie;
  if (body) headers["content-type"] = "application/json";
  return api[name](new Request(`${ORIGIN}${path}`, { method, headers, body: body && JSON.stringify(body) }));
}
const signIn = (ip, email, pass = password, path = "/api/auth/sign-in/email") =>
  call("auth", path, { method: "POST", ip, body: { email, password: pass } });

let alice, bob;
before(async () => {
  await prisma.rateLimit.deleteMany();
  await seed(prisma);
});
after(async () => {
  await prisma.user.deleteMany({ where: { email: { in: emails } } });
  await prisma.rateLimit.deleteMany();
  await prisma.$disconnect();
});

test("inscription et connexion (chemin direct et chemin réécrit par Vercel)", async () => {
  const cookies = [];
  for (const [i, email] of emails.entries()) {
    const ip = `203.0.113.${10 + i}`;
    const up = await call("auth", "/api/auth/sign-up/email", { method: "POST", ip, body: { name: "Test", email, password } });
    assert.equal(up.status, 200);
    const response = await signIn(ip, email, password, "/api/auth?__path=sign-in/email");
    assert.equal(response.status, 200);
    cookies.push(response.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "));
  }
  [alice, bob] = cookies;
  assert.match(alice, /session_token=/);
  assert.equal((await signIn("203.0.113.20", emails[0], "faux-mot-de-passe")).status, 401);
  const stored = await prisma.account.findFirst({ where: { user: { email: emails[0] } } });
  assert.ok(stored.password && !stored.password.includes(password));
});

test("sans session : véhicules et décodage refusés", async () => {
  const attempts = [
    ["vehicles", "/api/vehicles", {}],
    ["vehicles", "/api/vehicles", { method: "POST", body: { vin: VIN } }],
    ["vehicles", "/api/vehicles?id=x", { method: "DELETE" }],
    ["vin", "/api/vin", { method: "POST", body: { vin: VIN } }],
    ["vehicles", "/api/vehicles", { cookie: "better-auth.session_token=faux.faux" }],
  ];
  for (const [name, path, options] of attempts) assert.equal((await call(name, path, options)).status, 401);
  assert.equal(await prisma.userVehicle.count({ where: { user: { email: { in: emails } } } }), 0);
});

test("un utilisateur ne lit ni ne supprime le véhicule d'un autre", async () => {
  const body = { vin: VIN, nickname: "Bleue", configurationId: ID, userId: "autre" };
  const created = await call("vehicles", "/api/vehicles", { method: "POST", cookie: alice, body });
  assert.equal(created.status, 201);
  const { vehicle } = await created.json();
  const list = async (cookie) => (await (await call("vehicles", "/api/vehicles", { cookie })).json()).vehicles;
  const remove = (cookie) => call("vehicles", `/api/vehicles?id=${vehicle.id}`, { method: "DELETE", cookie });
  assert.deepEqual((await list(alice)).map((v) => v.id), [vehicle.id]);
  assert.deepEqual(await list(bob), []);
  assert.equal((await remove(bob)).status, 404);
  assert.equal((await list(alice)).length, 1);
  for (const bad of [undefined, null, ""]) {
    await assert.rejects(vehicles.listVehicles(prisma, bad), /userId/);
    await assert.rejects(vehicles.deleteVehicle(prisma, bad, vehicle.id), /userId/);
  }
  assert.equal((await remove(alice)).status, 200);
  assert.deepEqual(await list(alice), []);
});

test("origine étrangère ou absente refusée pour les mutations", async () => {
  for (const origin of ["https://pirate.example", null]) {
    const options = { method: "POST", cookie: alice, origin, body: { vin: VIN } };
    assert.equal((await call("vehicles", "/api/vehicles", options)).status, 403);
    assert.equal((await call("vin", "/api/vin", options)).status, 403);
    assert.equal((await call("auth", "/api/auth/sign-out", { ...options, body: {} })).status, 403);
  }
});

test("entrées invalides : erreurs sans NIV ni détail interne", async () => {
  const post = (body) => call("vehicles", "/api/vehicles", { method: "POST", cookie: alice, body });
  for (const body of [{ vin: `${VIN}9` }, { vin: 12 }, { vin: VIN, nickname: "x".repeat(51) }, { vin: VIN, configurationId: "inconnue" }]) {
    const response = await post(body);
    assert.equal(response.status, 400);
    assert.ok(!(await response.text()).includes(SERIAL));
  }
  assert.equal((await post({ vin: VIN })).status, 201);
  assert.equal((await post({ vin: VIN })).status, 409);
  assert.equal((await call("vehicles", "/api/vehicles", { method: "PUT", cookie: alice })).status, 405);
});

test("/api/vin : décodage avec cache en base, seul le motif sort", async () => {
  await prisma.vinPattern.deleteMany({ where: { pattern: "JF1GJAA6*DH" } });
  const real = globalThis.fetch;
  const urls = [];
  globalThis.fetch = async (u) => (urls.push(u), Response.json(fixture));
  try {
    for (let i = 0; i < 2; i++) {
      const response = await call("vin", "/api/vin", { method: "POST", cookie: alice, body: { vin: VIN } });
      assert.equal(response.status, 200);
      assert.deepEqual((await response.json()).candidates, [ID]);
    }
  } finally {
    globalThis.fetch = real;
  }
  assert.equal(urls.length, 1);
  assert.ok(!urls[0].includes(SERIAL));
  const cached = await prismaCache(prisma).get("JF1GJAA6*DH");
  assert.equal(cached.raw.Make, "SUBARU");
  assert.equal(typeof cached.fetchedAt, "number");
});

test("seed idempotent et historique ; spécifications publiques", async () => {
  await seed(prisma);
  const count = () => prisma.spec.count({ where: { configurationId: ID } });
  const start = await count();
  await seed(prisma);
  assert.equal(await count(), start);

  const key = "engine_oil.capacity_with_filter";
  const changed = readData();
  changed.specs[ID] = changed.specs[ID].map((s) => (s.key === key ? { ...s, value: 1 } : s));
  await seed(prisma, changed);
  assert.equal(await count(), start + 1);
  const read = async () => (await call("specs", `/api/specs?configuration=${ID}`, { origin: null })).json();
  assert.equal((await read()).specs.find((s) => s.key === key).value, 1);
  await seed(prisma);
  assert.equal(await count(), start + 2);
  assert.equal(await prisma.spec.count({ where: { configurationId: ID, key, supersededAt: null } }), 1);

  const body = await read();
  const data = readData();
  const byKey = (list) => [...list].sort((a, b) => a.key.localeCompare(b.key));
  assert.deepEqual(byKey(body.specs.map(({ source, ...s }) => s)), byKey(data.specs[ID]));
  assert.equal(body.recalls.length, data.recalls[ID].length);
  assert.equal((await call("specs", "/api/specs?configuration=inconnue")).status, 404);
  assert.equal((await call("specs", "/api/specs?configuration=../x")).status, 400);
});

test("limitation de débit sur la connexion", async () => {
  const statuses = [];
  for (let i = 0; i < 5; i++) statuses.push((await signIn("203.0.113.99", emails[0], "faux-mot-de-passe")).status);
  assert.deepEqual(statuses, [401, 401, 401, 429, 429]);
});
