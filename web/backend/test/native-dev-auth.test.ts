import { generateKeyPairSync, sign } from "node:crypto";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Clerk is NOT mocked here: real session tokens, signed with a throwaway key, go through the real
// clerkMiddleware. CLERK_JWT_KEY makes Clerk verify them locally, so nothing reaches the network.
const pem = { publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } } as const;
const ours = generateKeyPairSync("rsa", { modulusLength: 2048, ...pem });
const attacker = generateKeyPairSync("rsa", { modulusLength: 2048, ...pem });

const WEB = "http://localhost:3000";
const EXPO_WEB = "http://localhost:8081";

vi.mock("../src/db.js", () => ({
  prisma: {
    user: {
      findUnique: async ({ where }: { where: { id: string } }) => ({ id: where.id, role: "USER" }),
      findUniqueOrThrow: async () => ({ profile: null, goals: [] }),
    },
    userProfile: { findUnique: async () => null },
    exercise: { findMany: async () => [] },
    goal: { findFirst: async () => null },
    fitnessAssessment: { findFirst: async () => null },
  },
}));

// The header category Clerk puts on session tokens; it refuses any other kind of JWT.
const SESSION = { alg: "RS256", typ: "JWT", kid: "ins_test", cat: "cl_B7d4PD111AAA" };

const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

function token(claims: Record<string, unknown> = {}, key = ours.privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64(SESSION)}.${b64({
    iss: "https://test.clerk.accounts.dev",
    sub: "user_a",
    sid: "sess_a",
    iat: now - 5,
    nbf: now - 5,
    exp: now + 60,
    ...claims,
  })}`;
  return `${body}.${sign("RSA-SHA256", Buffer.from(body), key).toString("base64url")}`;
}

async function loadApp(env: Record<string, string> = {}) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  return (await import("../src/app.js")).app;
}

beforeEach(() => {
  vi.stubEnv("CLERK_PUBLISHABLE_KEY", `pk_test_${Buffer.from("test.clerk.accounts.dev$").toString("base64")}`);
  vi.stubEnv("CLERK_SECRET_KEY", "sk_test_fake");
  vi.stubEnv("CLERK_JWT_KEY", ours.publicKey);
  vi.stubEnv("CLIENT_URL", WEB);
  vi.stubEnv("EXPO_WEB_ORIGIN", "");
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("ALLOW_NATIVE_EXPO_DEV", "true");
});

afterEach(() => vi.unstubAllEnvs());

const get = (app: Awaited<ReturnType<typeof loadApp>>, path: string, jwt: string, headers = {}) =>
  request(app).get(path).set({ authorization: `Bearer ${jwt}`, ...headers });

describe("native Expo tokens (no azp claim)", () => {
  it("are accepted on /api/onboarding in development with the flag on", async () => {
    const res = await get(await loadApp(), "/api/onboarding", token());
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ completed: false, completedAt: null, experienceLevel: null, goals: [] });
  });

  it("are accepted for PUT too: an invalid body reaches validation", async () => {
    const res = await request(await loadApp())
      .put("/api/onboarding")
      .set("authorization", `Bearer ${token()}`)
      .send({ goal: "NOPE" });
    expect(res.status).toBe(400);
  });

  it("are accepted on /api/goals: an invalid body reaches validation", async () => {
    const res = await request(await loadApp()).put("/api/goals").set("authorization", `Bearer ${token()}`).send({});
    expect(res.status).toBe(400);
  });

  it("are accepted on /api/exercises/suggestions", async () => {
    const res = await get(await loadApp(), "/api/exercises/suggestions", token());
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("are accepted on /api/fitness-assessment", async () => {
    const res = await get(await loadApp(), "/api/fitness-assessment", token());
    expect(res.status).toBe(200);
    expect(res.body).toBeNull();
  });

  it("are rejected on the new routes when the flag is off", async () => {
    const app = await loadApp({ ALLOW_NATIVE_EXPO_DEV: "false" });
    expect((await get(app, "/api/exercises/suggestions", token())).status).toBe(401);
    expect((await request(app).put("/api/goals").set("authorization", `Bearer ${token()}`).send({})).status).toBe(401);
  });

  it.each([
    ["NODE_ENV is production", { NODE_ENV: "production" }],
    ["NODE_ENV is test", { NODE_ENV: "test" }],
    ["NODE_ENV is empty", { NODE_ENV: "" }],
    ["the flag is off", { ALLOW_NATIVE_EXPO_DEV: "false" }],
    ["the flag is empty", { ALLOW_NATIVE_EXPO_DEV: "" }],
    ["the flag is truthy but not \"true\"", { ALLOW_NATIVE_EXPO_DEV: "1" }],
  ])("are rejected when %s", async (_name, env) => {
    expect((await get(await loadApp(env), "/api/onboarding", token())).status).toBe(401);
  });

  it.each(["/api/users/me", "/api/onboarding/", "/api/users/me?x=/api/onboarding"])(
    "are never accepted on %s",
    async (path) => {
      expect((await get(await loadApp(), path, token())).status).toBe(401);
    },
  );

  it.each([
    ["an Origin header", { origin: WEB }],
    ["a cookie", { cookie: "a=b" }],
  ])("are rejected when the request has %s, as a browser's would", async (_name, headers) => {
    expect((await get(await loadApp(), "/api/onboarding", token(), headers)).status).toBe(401);
  });
});

describe("the relaxed path still verifies the token", () => {
  it.each([
    ["signed with another key", () => token({}, attacker.privateKey)],
    ["expired", () => token({ iat: 1000, nbf: 1000, exp: 2000 })],
    ["not valid yet", () => token({ nbf: Math.floor(Date.now() / 1000) + 3600 })],
    ["with a changed payload", () => {
      const [head, , signature] = token().split(".");
      return `${head}.${token({ sub: "user_b" }).split(".")[1]}.${signature}`;
    }],
    ["with alg none", () => `${b64({ ...SESSION, alg: "none" })}.${token().split(".")[1]}.`],
  ])("rejects a token %s", async (_name, make) => {
    expect((await get(await loadApp(), "/api/onboarding", make())).status).toBe(401);
  });

  it.each([
    ["not a JWT", "garbage"],
    ["payload not JSON", "a.b.c"],
    ["payload null", `a.${b64(null)}.c`],
    ["empty", ""],
  ])("answers 401, not 500, for a malformed token: %s", async (_name, jwt) => {
    expect((await get(await loadApp(), "/api/onboarding", jwt)).status).toBe(401);
  });

  it("rejects a request without a token, or with another scheme", async () => {
    const app = await loadApp();
    expect((await request(app).get("/api/onboarding")).status).toBe(401);
    expect((await request(app).get("/api/onboarding").set("authorization", `Basic ${token()}`)).status).toBe(401);
  });
});

describe("tokens with an azp claim (web)", () => {
  it.each(["/api/onboarding", "/api/users/me"])("our frontend's token works on %s", async (path) => {
    expect((await get(await loadApp(), path, token({ azp: WEB }), { origin: WEB })).status).toBe(200);
  });

  it("our frontend's token works in production", async () => {
    const app = await loadApp({ NODE_ENV: "production" });
    expect((await get(app, "/api/onboarding", token({ azp: WEB }), { origin: WEB })).status).toBe(200);
  });

  it.each(["https://evil.example", "", null])("azp %j is rejected, even without an Origin header", async (azp) => {
    expect((await get(await loadApp(), "/api/onboarding", token({ azp }))).status).toBe(401);
  });

  it("Expo web's token works only when EXPO_WEB_ORIGIN is set, and never in production", async () => {
    const jwt = token({ azp: EXPO_WEB });
    const status = async (env: Record<string, string>) =>
      (await get(await loadApp(env), "/api/onboarding", jwt, { origin: EXPO_WEB })).status;
    expect(await status({ EXPO_WEB_ORIGIN: EXPO_WEB })).toBe(200);
    expect(await status({ EXPO_WEB_ORIGIN: "" })).toBe(401);
    expect(await status({ EXPO_WEB_ORIGIN: EXPO_WEB, NODE_ENV: "production" })).toBe(401);
  });
});
