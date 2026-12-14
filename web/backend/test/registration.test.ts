import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";

// Fake credentials for isolated automated testing.
const WEBHOOK_KEY = Buffer.from("fitnutro-test-webhook-key-000000");

process.env.CLERK_WEBHOOK_SIGNING_SECRET =
  `whsec_${WEBHOOK_KEY.toString("base64")}`;

process.env.BLOB_READ_WRITE_TOKEN =
  "vercel_blob_rw_teststore_testsecret";

// Mock state for registration tests.
const state = vi.hoisted(() => ({
  auth: {
    isAuthenticated: false,
    userId: null as string | null,
  },
  findUnique: vi.fn(),
  getUser: vi.fn(),
  upsert: vi.fn(),
  deleteMany: vi.fn(),
  findProfile: vi.fn(),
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
      upsert: state.upsert,
      deleteMany: state.deleteMany,
    },
    userProfile: {
      findUnique: state.findProfile,
    },
  },
}));

const { app } = await import("../src/app.js");

// Reset mocks before every test.
beforeEach(() => {
  vi.resetAllMocks();

  state.auth = {
    isAuthenticated: false,
    userId: null,
  };

  state.findProfile.mockResolvedValue(null);
});

describe("SCRUM-14 - User Registration", () => {
  it("synchronizes a newly registered Clerk user", async () => {
    state.auth = {
      isAuthenticated: true,
      userId: "user_new",
    };

    // The user does not exist in the database yet.
    state.findUnique.mockResolvedValueOnce(null);

    const userData = {
      email: "registration-test@example.com",
      firstName: "Test",
      lastName: "User",
      imageUrl: "https://example.com/profile.png",
    };

    // Simulate user information returned by Clerk.
    state.getUser.mockResolvedValueOnce({
      id: "user_new",
      primaryEmailAddress: {
        emailAddress: userData.email,
      },
      firstName: userData.firstName,
      lastName: userData.lastName,
      imageUrl: userData.imageUrl,
    });

    // Simulate successful database synchronization.
    state.upsert.mockResolvedValueOnce({
      id: "user_new",
      ...userData,
      role: "USER",
    });

    const response = await request(app)
      .get("/api/users/me")
      .expect(200);

    expect(state.findUnique).toHaveBeenCalledWith({
      where: { id: "user_new" },
    });

    expect(state.getUser).toHaveBeenCalledWith("user_new");

    expect(state.upsert).toHaveBeenCalledTimes(1);

    expect(state.upsert).toHaveBeenCalledWith({
      where: { id: "user_new" },
      create: {
        id: "user_new",
        ...userData,
      },
      update: userData,
    });

    expect(response.body).toMatchObject({
      id: "user_new",
      ...userData,
      role: "USER",
      profile: null,
    });
  });

  it("returns an existing user without unnecessary synchronization", async () => {
    state.auth = {
      isAuthenticated: true,
      userId: "user_existing",
    };

    const existingUser = {
      id: "user_existing",
      email: "existing-test@example.com",
      firstName: "Existing",
      lastName: "User",
      imageUrl: null,
      role: "USER",
    };

    // Simulate an existing user record in Neon.
    state.findUnique.mockResolvedValueOnce(existingUser);

    const response = await request(app)
      .get("/api/users/me")
      .expect(200);

    // Verify that the existing user was retrieved.
    expect(state.findUnique).toHaveBeenCalledTimes(1);

    expect(state.findUnique).toHaveBeenCalledWith({
      where: { id: "user_existing" },
    });

    // No additional synchronization should occur.
    expect(state.getUser).not.toHaveBeenCalled();
    expect(state.upsert).not.toHaveBeenCalled();

    // Verify the returned user information.
    expect(response.body).toMatchObject({
      ...existingUser,
      profile: null,
    });
  });

  it("synchronizes a user after a correctly signed user.created webhook", async () => {
    const userId = "user_webhook_new";

    const userData = {
      email: "webhook-test@example.com",
      firstName: "Webhook",
      lastName: "User",
      imageUrl: "https://example.com/profile.png",
    };

    // Simulate Clerk returning the newly created user.
    state.getUser.mockResolvedValueOnce({
      id: userId,
      primaryEmailAddress: {
        emailAddress: userData.email,
      },
      firstName: userData.firstName,
      lastName: userData.lastName,
      imageUrl: userData.imageUrl,
    });

    // Simulate successful database synchronization.
    state.upsert.mockResolvedValueOnce({
      id: userId,
      ...userData,
      role: "USER",
    });

    // Prepare the Clerk webhook event.
    const body = JSON.stringify({
      type: "user.created",
      data: { id: userId },
    });

    const messageId = "msg_user_created";
    const timestamp = String(Math.floor(Date.now() / 1000));

    // Generate a valid webhook signature.
    const signature = createHmac("sha256", WEBHOOK_KEY)
      .update(`${messageId}.${timestamp}.${body}`)
      .digest("base64");

    const response = await request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": messageId,
        "svix-timestamp": timestamp,
        "svix-signature": `v1,${signature}`,
      })
      .send(body)
      .expect(200);

    expect(state.getUser).toHaveBeenCalledWith(userId);

    expect(state.upsert).toHaveBeenCalledTimes(1);

    expect(state.upsert).toHaveBeenCalledWith({
      where: { id: userId },
      create: { id: userId, ...userData },
      update: userData,
    });

    expect(state.deleteMany).not.toHaveBeenCalled();

    expect(response.body).toEqual({
      received: true,
    });
  });

  it("synchronizes updated user details after a user.updated webhook", async () => {
    const userId = "user_updated";

    const updatedData = {
      email: "updated-test@example.com",
      firstName: "Updated",
      lastName: "User",
      imageUrl: "https://example.com/updated-profile.png",
    };

    // Simulate updated user information from Clerk.
    state.getUser.mockResolvedValueOnce({
      id: userId,
      primaryEmailAddress: {
        emailAddress: updatedData.email,
      },
      firstName: updatedData.firstName,
      lastName: updatedData.lastName,
      imageUrl: updatedData.imageUrl,
    });

    // Simulate successful database update.
    state.upsert.mockResolvedValueOnce({
      id: userId,
      ...updatedData,
      role: "USER",
    });

    const body = JSON.stringify({
      type: "user.updated",
      data: { id: userId },
    });

    const messageId = "msg_user_updated";
    const timestamp = String(Math.floor(Date.now() / 1000));

    const signature = createHmac("sha256", WEBHOOK_KEY)
      .update(`${messageId}.${timestamp}.${body}`)
      .digest("base64");

    const response = await request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": messageId,
        "svix-timestamp": timestamp,
        "svix-signature": `v1,${signature}`,
      })
      .send(body)
      .expect(200);

    expect(state.getUser).toHaveBeenCalledWith(userId);

    expect(state.upsert).toHaveBeenCalledTimes(1);

    expect(state.upsert).toHaveBeenCalledWith({
      where: { id: userId },
      create: { id: userId, ...updatedData },
      update: updatedData,
    });

    expect(state.deleteMany).not.toHaveBeenCalled();

    expect(response.body).toEqual({
      received: true,
    });
  });

  it("handles Clerk API failure without creating a database user", async () => {
    const userId = "user_clerk_failure";

    // Simulate an authenticated user.
    state.auth = {
      isAuthenticated: true,
      userId,
    };

    // The user does not exist in Neon.
    state.findUnique.mockResolvedValueOnce(null);

    // Simulate a Clerk API failure.
    state.getUser.mockRejectedValueOnce(
      new Error("Clerk API unavailable"),
    );

    const response = await request(app)
      .get("/api/users/me")
      .expect(500);

    // Verify that the database lookup occurred.
    expect(state.findUnique).toHaveBeenCalledWith({
      where: { id: userId },
    });

    // Verify that Clerk was contacted.
    expect(state.getUser).toHaveBeenCalledTimes(1);
    expect(state.getUser).toHaveBeenCalledWith(userId);

    // No incomplete user should be created.
    expect(state.upsert).not.toHaveBeenCalled();

    // Profile retrieval should not proceed.
    expect(state.findProfile).not.toHaveBeenCalled();

    // Verify the error response.
    expect(response.status).toBe(500);
  });

  it("handles database synchronization failure without returning a successful response", async () => {
    const userId = "user_database_failure";

    // Simulate an authenticated Clerk user.
    state.auth = {
      isAuthenticated: true,
      userId,
    };

    // The user does not exist in Neon.
    state.findUnique.mockResolvedValueOnce(null);

    const userData = {
      email: "database-test@example.com",
      firstName: "Database",
      lastName: "Test",
      imageUrl: null,
    };

    // Simulate successful retrieval from Clerk.
    state.getUser.mockResolvedValueOnce({
      id: userId,
      primaryEmailAddress: {
        emailAddress: userData.email,
      },
      firstName: userData.firstName,
      lastName: userData.lastName,
      imageUrl: userData.imageUrl,
    });

    // Simulate a database failure.
    state.upsert.mockRejectedValueOnce(
      new Error("Database synchronization failed"),
    );

    const response = await request(app)
      .get("/api/users/me")
      .expect(500);

    expect(state.findUnique).toHaveBeenCalledWith({
      where: { id: userId },
    });

    expect(state.getUser).toHaveBeenCalledWith(userId);

    expect(state.upsert).toHaveBeenCalledTimes(1);

    expect(state.upsert).toHaveBeenCalledWith({
      where: { id: userId },
      create: { id: userId, ...userData },
      update: userData,
    });

    // Profile retrieval must not continue.
    expect(state.findProfile).not.toHaveBeenCalled();

    expect(response.status).toBe(500);
  });

  it("acknowledges a late user.created webhook for a deleted Clerk user", async () => {
    const userId = "user_deleted_before_creation_webhook";

    // Clerk no longer has this user when the event arrives.
    state.getUser.mockRejectedValueOnce({ status: 404 });

    const body = JSON.stringify({
      type: "user.created",
      data: { id: userId },
    });

    const messageId = "msg_late_user_created";
    const timestamp = String(Math.floor(Date.now() / 1000));

    const signature = createHmac("sha256", WEBHOOK_KEY)
      .update(`${messageId}.${timestamp}.${body}`)
      .digest("base64");

    const response = await request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": messageId,
        "svix-timestamp": timestamp,
        "svix-signature": `v1,${signature}`,
      })
      .send(body)
      .expect(200);

    expect(state.getUser).toHaveBeenCalledTimes(1);
    expect(state.getUser).toHaveBeenCalledWith(userId);

    // A late event must not recreate or modify the deleted user.
    expect(state.upsert).not.toHaveBeenCalled();
    expect(state.deleteMany).not.toHaveBeenCalled();

    expect(response.body).toEqual({ received: true });
  });

  it("acknowledges a late user.updated webhook for a deleted Clerk user", async () => {
    const userId = "user_deleted_before_update_webhook";

    // Clerk no longer has this user when the event arrives.
    state.getUser.mockRejectedValueOnce({ status: 404 });

    const body = JSON.stringify({
      type: "user.updated",
      data: { id: userId },
    });

    const messageId = "msg_late_user_updated";
    const timestamp = String(Math.floor(Date.now() / 1000));

    const signature = createHmac("sha256", WEBHOOK_KEY)
      .update(`${messageId}.${timestamp}.${body}`)
      .digest("base64");

    const response = await request(app)
      .post("/api/webhooks/clerk")
      .set({
        "content-type": "application/json",
        "svix-id": messageId,
        "svix-timestamp": timestamp,
        "svix-signature": `v1,${signature}`,
      })
      .send(body)
      .expect(200);

    expect(state.getUser).toHaveBeenCalledTimes(1);
    expect(state.getUser).toHaveBeenCalledWith(userId);

    // A late event must not recreate or modify the deleted user.
    expect(state.upsert).not.toHaveBeenCalled();
    expect(state.deleteMany).not.toHaveBeenCalled();

    expect(response.body).toEqual({ received: true });
  });
});
