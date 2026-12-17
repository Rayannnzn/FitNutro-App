
import { createHmac } from "node:crypto";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Set before the app is imported.
// Both values are fake but correctly shaped.
const WEBHOOK_KEY = Buffer.from("fitnutro-test-webhook-key-000000");

process.env.CLERK_WEBHOOK_SIGNING_SECRET =
  `whsec_${WEBHOOK_KEY.toString("base64")}`;

process.env.BLOB_READ_WRITE_TOKEN =
  "vercel_blob_rw_teststore_testsecret";

// Shared mock state.
const state = vi.hoisted(() => ({
  auth: {
    isAuthenticated: false,
    userId: null as string | null,
  },

  deleteMany: vi.fn(async () => ({ count: 1 })),

  getUser: vi.fn(),

  upsert: vi.fn(),

  findUnique: vi.fn(
    async (
      { where }: { where: { id: string } },
    ): Promise<{ id: string; role: string } | null> => ({
      id: where.id,
      role: "USER",
    }),
  ),
}));

// Mock Clerk authentication.
vi.mock("@clerk/express", () => ({
  clerkMiddleware: () =>
    (_req: unknown, _res: unknown, next: () => void) => next(),

  getAuth: () => state.auth,

  clerkClient: {
    users: {
      getUser: state.getUser,
    },
  },
}));

// Mock Vercel Blob.
vi.mock("@vercel/blob", () => ({
  list: vi.fn(async () => ({
    blobs: [],
    hasMore: false,
  })),

  del: vi.fn(),
}));

// Mock Prisma database operations.
vi.mock("../src/db.js", () => ({
  prisma: {
    user: {
      findUnique: state.findUnique,
      deleteMany: state.deleteMany,
      upsert: state.upsert,
    },

    userProfile: {
      findUnique: vi.fn(async () => null),
    },
  },
}));

const { app, allowedOrigins } = await import("../src/app.js");

const signIn = (userId: string) =>
  (state.auth = {
    isAuthenticated: true,
    userId,
  });

// Reset authentication and mock state before each test.
beforeEach(() => {
  state.auth = {
    isAuthenticated: false,
    userId: null,
  };

  state.deleteMany.mockClear();
  state.getUser.mockReset();
  state.upsert.mockReset();

  state.findUnique.mockReset();
  state.findUnique.mockImplementation(async ({ where }) => ({
    id: where.id,
    role: "USER",
  }));
});

// CORS configuration tests.
describe("allowedOrigins", () => {
  it("is the local frontend when nothing is set", () => {
    expect(allowedOrigins({})).toEqual([
      "http://localhost:3000",
    ]);
  });

  it("is the deployment's own URLs on Vercel, without localhost", () => {
    expect(
      allowedOrigins({
        VERCEL_PROJECT_PRODUCTION_URL: "fitnutro.vercel.app",
        VERCEL_URL: "fitnutro-abc123.vercel.app",
      }),
    ).toEqual([
      "https://fitnutro.vercel.app",
      "https://fitnutro-abc123.vercel.app",
    ]);
  });

  it("adds CLIENT_URL, for a custom domain", () => {
    expect(
      allowedOrigins({
        CLIENT_URL: "https://fitnutro.app",
        VERCEL_URL: "fitnutro-abc123.vercel.app",
      }),
    ).toEqual([
      "https://fitnutro.app",
      "https://fitnutro-abc123.vercel.app",
    ]);
  });
});

// Authentication and user retrieval tests.
describe("GET /api/users/me", () => {
  it("rejects a signed-out request", async () => {
    await request(app)
      .get("/api/users/me")
      .expect(401);
  });

  it("returns the signed-in user's row", async () => {
    signIn("user_a");

    const res = await request(app)
      .get("/api/users/me")
      .expect(200);

    expect(res.body).toMatchObject({
      id: "user_a",
      role: "USER",
      profile: null,
    });
  });

  // SCRUM-14: Regression test for a deleted Clerk user.
  it("rejects a session whose user Clerk has deleted", async () => {
    signIn("user_gone");

    // No local user record exists in Neon.
    state.findUnique.mockResolvedValueOnce(null);

    // Simulate Clerk returning 404 for a deleted account.
    state.getUser.mockRejectedValueOnce({
      status: 404,
    });

    const response = await request(app)
      .get("/api/users/me")
      .expect(401);

    // Verify that the local database was checked.
    expect(state.findUnique).toHaveBeenCalledWith({
      where: { id: "user_gone" },
    });

    // Verify that Clerk was contacted.
    expect(state.getUser).toHaveBeenCalledWith(
      "user_gone",
    );

    // The deleted account must not be recreated.
    expect(state.upsert).not.toHaveBeenCalled();

    // Verify the exact unauthorized JSON response.
    expect(response.body).toEqual({
      error: "Not signed in",
    });
  });
});

// Clerk webhook tests.
describe("POST /api/webhooks/clerk", () => {
  const body = JSON.stringify({
    type: "user.deleted",
    data: {
      id: "user_gone",
      deleted: true,
    },
  });

  const send = (signature: string) =>
    request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": "msg_1",
        "svix-timestamp": String(
          Math.floor(Date.now() / 1000),
        ),
        "svix-signature": signature,
      })
      .send(body);

  it("rejects a bad signature and touches nothing", async () => {
    await send(
      "v1,bm90LWEtcmVhbC1zaWduYXR1cmU=",
    ).expect(400);

    expect(state.deleteMany).not.toHaveBeenCalled();
  });

  it("accepts a correctly signed event and deletes the user", async () => {
    const timestamp = String(
      Math.floor(Date.now() / 1000),
    );

    const signature = createHmac("sha256", WEBHOOK_KEY)
      .update(`msg_1.${timestamp}.${body}`)
      .digest("base64");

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

    expect(state.deleteMany).toHaveBeenCalledWith({
      where: { id: "user_gone" },
    });
  });
});

// Food upload authorization tests.
describe("POST /api/uploads/food", () => {
  const tokenRequest = (pathname: string) => ({
    type: "blob.generate-client-token",

    payload: {
      pathname,
      clientPayload: null,
      multipart: false,
    },
  });

  it("rejects a signed-out request", async () => {
    await request(app)
      .post("/api/uploads/food")
      .send(tokenRequest("food/user_a/lunch.jpg"))
      .expect(401);
  });

  it("refuses a path in another user's folder", async () => {
    signIn("user_a");

    for (const path of [
      "food/user_b/lunch.jpg",
      "food/user_a/../user_b/lunch.jpg",
      "lunch.jpg",
    ]) {
      await request(app)
        .post("/api/uploads/food")
        .send(tokenRequest(path))
        .expect(400);
    }
  });

  it("issues a client token for the user's own folder", async () => {
    signIn("user_a");

    const res = await request(app)
      .post("/api/uploads/food")
      .send(tokenRequest("food/user_a/lunch.jpg"))
      .expect(200);

    expect(res.body.clientToken).toMatch(
      /^vercel_blob_client_/,
    );
  });
});

// SCRUM-94: Authentication and session tests.
describe("SCRUM-94 - Authentication and Sessions", () => {
  it("rejects unauthorized access without querying the user database", async () => {
    const response = await request(app)
      .get("/api/users/me")
      .expect(401);

    expect(response.body).toEqual({
      error: "Not signed in",
    });

    expect(state.findUnique).not.toHaveBeenCalled();
  });

  it("retrieves only the authenticated user's account", async () => {
    signIn("user_a");

    const response = await request(app)
      .get("/api/users/me?userId=user_b")
      .expect(200);

    expect(response.body.id).toBe("user_a");

    expect(state.findUnique).toHaveBeenCalledWith({
      where: { id: "user_a" },
    });
  });

  it("rejects access after authentication is lost", async () => {
    signIn("user_a");

    await request(app)
      .get("/api/users/me")
      .expect(200);

    state.auth = {
      isAuthenticated: false,
      userId: null,
    };

    await request(app)
      .get("/api/users/me")
      .expect(401);
  });
});

// SCRUM-15: Authentication security tests.
describe("SCRUM-15 - Authentication Security", () => {
  it("rejects authentication without a user ID", async () => {
    state.auth = {
      isAuthenticated: true,
      userId: null,
    };

    await request(app)
      .get("/api/users/me")
      .expect(401);

    expect(state.findUnique).not.toHaveBeenCalled();
  });

  it("prevents caching of protected account data", async () => {
    signIn("user_a");

    const response = await request(app)
      .get("/api/users/me")
      .expect(200);

    expect(response.headers["cache-control"])
      .toBe("no-store");
  });

  it("returns a safe error when the database fails", async () => {
    signIn("user_a");

    state.findUnique.mockRejectedValueOnce(
      new Error("Internal database failure")
    );

    const response = await request(app)
      .get("/api/users/me")
      .expect(500);

    expect(response.body).toEqual({
      error: "Unable to authenticate user",
    });

    expect(response.text)
      .not.toContain("Internal database failure");
  });

  // SCRUM-15 / SCRUM-94:
  // A user ID alone must not grant authenticated access.
  it("rejects unauthenticated requests even when a user ID is present", async () => {
    state.auth = {
      isAuthenticated: false,
      userId: "user_a",
    };

    const response = await request(app)
      .get("/api/users/me")
      .expect(401);

    // Verify the unauthorized response.
    expect(response.body).toEqual({
      error: "Not signed in",
    });

    // Unauthorized responses must not be cached.
    expect(response.headers["cache-control"])
      .toBe("no-store");

    // No database lookup or user synchronization.
    expect(state.findUnique).not.toHaveBeenCalled();
    expect(state.getUser).not.toHaveBeenCalled();
    expect(state.upsert).not.toHaveBeenCalled();
  });
});
