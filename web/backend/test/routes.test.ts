import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  del: vi.fn(),
  deleteMany: vi.fn(),
  upsert: vi.fn(),
  getUser: vi.fn(),
  event: vi.fn(),
}));

vi.mock("@clerk/express", () => ({
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  getAuth: () => ({ isAuthenticated: true, userId: "user_a" }),
  clerkClient: { users: { getUser: mocks.getUser } },
}));
// Signature checks are covered in app.test.ts; here only the handling of verified events matters.
vi.mock("@clerk/express/webhooks", () => ({ verifyWebhook: mocks.event }));
vi.mock("@vercel/blob", () => ({ list: mocks.list, del: mocks.del }));
vi.mock("../src/db.js", () => ({
  prisma: {
    user: { findUnique: async () => ({ id: "user_a" }), deleteMany: mocks.deleteMany, upsert: mocks.upsert },
  },
}));

const { app } = await import("../src/app.js");
const webhook = () => request(app).post("/api/webhooks/clerk").set("content-type", "application/json").send("{}");

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_teststore_testsecret");
});
afterEach(() => vi.unstubAllEnvs());

it("GET /api/health answers without signing in", async () => {
  const res = await request(app).get("/api/health").expect(200);
  expect(res.body).toEqual({ status: "ok" });
});

it("photo uploads answer 503 when Blob is not configured", async () => {
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
  await request(app).post("/api/uploads/food").send({}).expect(503);
});

it("PUT /api/onboarding without a body is a 400, not a crash", async () => {
  await request(app).put("/api/onboarding").expect(400);
});

describe("verified Clerk webhooks", () => {
  it("deleting a user removes every page of their photos, then the row", async () => {
    mocks.event.mockResolvedValue({ type: "user.deleted", data: { id: "user_a" } });
    mocks.list
      .mockResolvedValueOnce({ blobs: [{ url: "one" }, { url: "two" }], hasMore: true, cursor: "next" })
      .mockResolvedValueOnce({ blobs: [{ url: "three" }], hasMore: false });
    await webhook().expect(200);
    expect(mocks.list.mock.calls).toEqual([
      [{ prefix: "food/user_a/", cursor: undefined }],
      [{ prefix: "food/user_a/", cursor: "next" }],
    ]);
    expect(mocks.del.mock.calls).toEqual([[["one", "two"]], [["three"]]]);
    expect(mocks.deleteMany).toHaveBeenCalledWith({ where: { id: "user_a" } });
    expect(mocks.del.mock.invocationCallOrder[1]).toBeLessThan(mocks.deleteMany.mock.invocationCallOrder[0]);
  });

  it("deleting a user works when Blob is not configured", async () => {
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    mocks.event.mockResolvedValue({ type: "user.deleted", data: { id: "user_a" } });
    await webhook().expect(200);
    expect(mocks.list).not.toHaveBeenCalled();
    expect(mocks.deleteMany).toHaveBeenCalledOnce();
  });

  it.each([
    ["a deletion without an id", { type: "user.deleted", data: {} }],
    ["an unrelated event", { type: "session.created", data: { id: "sess_a" } }],
  ])("acknowledges %s and changes nothing", async (_name, event) => {
    mocks.event.mockResolvedValue(event);
    await webhook().expect(200);
    expect(mocks.deleteMany).not.toHaveBeenCalled();
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it("stores an empty email for a user who has none", async () => {
    mocks.event.mockResolvedValue({ type: "user.updated", data: { id: "user_a" } });
    mocks.getUser.mockResolvedValue({ primaryEmailAddress: null, firstName: "A", lastName: null, imageUrl: "" });
    await webhook().expect(200);
    expect(mocks.upsert.mock.calls[0][0].update.email).toBe("");
  });
});
