import { createHmac } from "node:crypto";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Set before the app is imported. Both values are fake but correctly shaped.
const WEBHOOK_KEY = Buffer.from("fitnutro-test-webhook-key-000000");
process.env.CLERK_WEBHOOK_SIGNING_SECRET = `whsec_${WEBHOOK_KEY.toString("base64")}`;
process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_teststore_testsecret";

const state = vi.hoisted(() => ({
  auth: { isAuthenticated: false, userId: null as string | null },
  deleteMany: vi.fn(async () => ({ count: 1 })),
}));

vi.mock("@clerk/express", () => ({
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  getAuth: () => state.auth,
  clerkClient: { users: { getUser: vi.fn() } },
}));
vi.mock("@vercel/blob", () => ({
  list: vi.fn(async () => ({ blobs: [], hasMore: false })),
  del: vi.fn(),
}));
vi.mock("../src/db.js", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => ({ id: where.id, role: "USER" })),
      deleteMany: state.deleteMany,
    },
    userProfile: { findUnique: vi.fn(async () => null) },
  },
}));

const { app, allowedOrigins } = await import("../src/app.js");

const signIn = (userId: string) => (state.auth = { isAuthenticated: true, userId });

beforeEach(() => {
  state.auth = { isAuthenticated: false, userId: null };
  state.deleteMany.mockClear();
});

describe("allowedOrigins", () => {
  it("is the local frontend when nothing is set", () => {
    expect(allowedOrigins({})).toEqual(["http://localhost:3000"]);
  });

  it("is the deployment's own URLs on Vercel, without localhost", () => {
    expect(
      allowedOrigins({ VERCEL_PROJECT_PRODUCTION_URL: "fitnutro.vercel.app", VERCEL_URL: "fitnutro-abc123.vercel.app" }),
    ).toEqual(["https://fitnutro.vercel.app", "https://fitnutro-abc123.vercel.app"]);
  });

  it("adds CLIENT_URL, for a custom domain", () => {
    expect(allowedOrigins({ CLIENT_URL: "https://fitnutro.app", VERCEL_URL: "fitnutro-abc123.vercel.app" })).toEqual([
      "https://fitnutro.app",
      "https://fitnutro-abc123.vercel.app",
    ]);
  });
});

describe("GET /api/users/me", () => {
  it("rejects a signed-out request", async () => {
    await request(app).get("/api/users/me").expect(401);
  });

  it("returns the signed-in user's row", async () => {
    signIn("user_a");
    const res = await request(app).get("/api/users/me").expect(200);
    expect(res.body).toMatchObject({ id: "user_a", role: "USER", profile: null });
  });
});

describe("POST /api/webhooks/clerk", () => {
  const body = JSON.stringify({ type: "user.deleted", data: { id: "user_gone", deleted: true } });
  const send = (signature: string) =>
    request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": "msg_1",
        "svix-timestamp": String(Math.floor(Date.now() / 1000)),
        "svix-signature": signature,
      })
      .send(body);

  it("rejects a bad signature and touches nothing", async () => {
    await send("v1,bm90LWEtcmVhbC1zaWduYXR1cmU=").expect(400);
    expect(state.deleteMany).not.toHaveBeenCalled();
  });

  it("accepts a correctly signed event and deletes the user", async () => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac("sha256", WEBHOOK_KEY).update(`msg_1.${timestamp}.${body}`).digest("base64");
    await request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": "msg_1",
        "svix-timestamp": timestamp,
        "svix-signature": `v1,${signature}`,
      })
      .send(body)
      .expect(200);
    expect(state.deleteMany).toHaveBeenCalledWith({ where: { id: "user_gone" } });
  });
});

describe("POST /api/uploads/food", () => {
  const tokenRequest = (pathname: string) => ({
    type: "blob.generate-client-token",
    payload: { pathname, clientPayload: null, multipart: false },
  });

  it("rejects a signed-out request", async () => {
    await request(app).post("/api/uploads/food").send(tokenRequest("food/user_a/lunch.jpg")).expect(401);
  });

  it("refuses a path in another user's folder", async () => {
    signIn("user_a");
    for (const path of ["food/user_b/lunch.jpg", "food/user_a/../user_b/lunch.jpg", "lunch.jpg"]) {
      await request(app).post("/api/uploads/food").send(tokenRequest(path)).expect(400);
    }
  });

  it("issues a client token for the user's own folder", async () => {
    signIn("user_a");
    const res = await request(app).post("/api/uploads/food").send(tokenRequest("food/user_a/lunch.jpg")).expect(200);
    expect(res.body.clientToken).toMatch(/^vercel_blob_client_/);
  });
});
