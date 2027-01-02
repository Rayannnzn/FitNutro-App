
import express from "express";
import request from "supertest";
import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from "vitest";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

const { db, tx } = vi.hoisted(() => ({
  db: {
    user: {
      findUniqueOrThrow: vi.fn(),
    },
    $transaction: vi.fn(),
  },

  tx: {
    $queryRaw: vi.fn(),

    userProfile: {
      createMany: vi.fn(),
      updateMany: vi.fn(),
    },

    goal: {
      updateMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  },
}));

// Mock Prisma to avoid changing the real database.
vi.mock("../src/db.js", () => ({
  prisma: db,
}));

// Simulate an already authenticated user.
vi.mock("../src/middleware/requireUser.js", () => ({
  requireUser: (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    res.locals.user = { id: "user_a" };
    next();
  },
}));

import onboardingRouter from "../src/routes/onboarding.js";

const app = express();

app.use(express.json());
app.use("/api/onboarding", onboardingRouter);

const completedAt =
  new Date("2026-12-15T10:00:00.000Z");

describe("SCRUM-100 - Mobile Onboarding", () => {

  beforeEach(() => {
    vi.resetAllMocks();

    db.user.findUniqueOrThrow.mockResolvedValue({
      profile: null,
      goals: [],
    });

    db.$transaction.mockImplementation(
      async (
        callback: (client: typeof tx) => Promise<void>
      ) => callback(tx)
    );

    tx.userProfile.createMany.mockResolvedValue({
      count: 1,
    });

    tx.userProfile.updateMany.mockResolvedValue({
      count: 1,
    });

    tx.goal.findFirst.mockResolvedValue(null);

    tx.goal.create.mockResolvedValue({
      id: "goal_1",
    });
  });

  // Test 1: New user's onboarding status.
  it("returns incomplete status for a new user", async () => {
    const response = await request(app)
      .get("/api/onboarding");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      completed: false,
      completedAt: null,
      experienceLevel: null,
      goals: [],
    });
  });

  // Test 2: Returning user's onboarding status.
  it("returns completed onboarding status", async () => {
    db.user.findUniqueOrThrow.mockResolvedValue({
      profile: {
        experienceLevel: "BEGINNER",
        onboardingCompletedAt: completedAt,
      },
      goals: [
        { type: "BUILD_MUSCLE" },
      ],
    });

    const response = await request(app)
      .get("/api/onboarding");

    expect(response.status).toBe(200);
    expect(response.body.completed).toBe(true);

    expect(response.body.completedAt)
      .toBe(completedAt.toISOString());

    expect(response.body.experienceLevel)
      .toBe("BEGINNER");

    expect(response.body.goals)
      .toEqual(["BUILD_MUSCLE"]);
  });

  // Test 3: Reject an invalid fitness goal.
  it("rejects invalid fitness goals", async () => {
    const response = await request(app)
      .put("/api/onboarding")
      .send({
        goal: "INVALID_GOAL",
        experienceLevel: "BEGINNER",
      });

    expect(response.status).toBe(400);

    expect(response.body.error)
      .toBe("Invalid fitness goal");

    expect(db.$transaction)
      .not.toHaveBeenCalled();
  });

  // Test 4: Reject an invalid experience level.
  it("rejects invalid experience levels", async () => {
    const response = await request(app)
      .put("/api/onboarding")
      .send({
        goal: "BUILD_MUSCLE",
        experienceLevel: "INVALID_LEVEL",
      });

    expect(response.status).toBe(400);

    expect(response.body.error)
      .toBe("Invalid experience level");

    expect(db.$transaction)
      .not.toHaveBeenCalled();
  });

  // Test 5: Reject missing preferences.
  it("rejects missing onboarding preferences", async () => {
    const response = await request(app)
      .put("/api/onboarding")
      .send({});

    expect(response.status).toBe(400);

    expect(db.$transaction)
      .not.toHaveBeenCalled();
  });

  // Test 6: Save valid onboarding preferences.
  it("saves valid onboarding preferences", async () => {
    db.user.findUniqueOrThrow.mockResolvedValue({
      profile: {
        experienceLevel: "BEGINNER",
        onboardingCompletedAt: completedAt,
      },
      goals: [
        { type: "BUILD_MUSCLE" },
      ],
    });

    const response = await request(app)
      .put("/api/onboarding")
      .send({
        goal: "BUILD_MUSCLE",
        experienceLevel: "BEGINNER",
      });

    expect(response.status).toBe(200);
    expect(response.body.completed).toBe(true);

    expect(tx.userProfile.updateMany)
      .toHaveBeenCalledWith({
        where: {
          userId: "user_a",
          onboardingCompletedAt: null,
        },
        data: {
          experienceLevel: "BEGINNER",
          onboardingCompletedAt: expect.any(Date),
        },
      });

    expect(tx.goal.create)
      .toHaveBeenCalledWith({
        data: {
          userId: "user_a",
          type: "BUILD_MUSCLE",
        },
      });
  });

  // Test 7: Do not repeat completed onboarding.
  it("does not overwrite completed onboarding", async () => {
    tx.userProfile.updateMany.mockResolvedValue({
      count: 0,
    });

    db.user.findUniqueOrThrow.mockResolvedValue({
      profile: {
        experienceLevel: "BEGINNER",
        onboardingCompletedAt: completedAt,
      },
      goals: [
        { type: "BUILD_MUSCLE" },
      ],
    });

    const response = await request(app)
      .put("/api/onboarding")
      .send({
        goal: "LOSE_WEIGHT",
        experienceLevel: "ADVANCED",
      });

    expect(response.status).toBe(200);

    expect(response.body.experienceLevel)
      .toBe("BEGINNER");

    expect(response.body.goals)
      .toEqual(["BUILD_MUSCLE"]);

    expect(tx.goal.updateMany)
      .not.toHaveBeenCalled();

    expect(tx.goal.create)
      .not.toHaveBeenCalled();
  });

  // Test 8: Prevent duplicate active goals.
  it("does not create duplicate active goals", async () => {
    tx.goal.findFirst.mockResolvedValue({
      id: "existing_goal",
    });

    db.user.findUniqueOrThrow.mockResolvedValue({
      profile: {
        experienceLevel: "BEGINNER",
        onboardingCompletedAt: completedAt,
      },
      goals: [
        { type: "BUILD_MUSCLE" },
      ],
    });

    const response = await request(app)
      .put("/api/onboarding")
      .send({
        goal: "BUILD_MUSCLE",
        experienceLevel: "BEGINNER",
      });

    expect(response.status).toBe(200);

    expect(tx.goal.create)
      .not.toHaveBeenCalled();
  });

  // Test 9: Ignore a different user ID in the request.
  it("uses the authenticated user's ID", async () => {
    const response = await request(app)
      .put("/api/onboarding")
      .send({
        userId: "user_b",
        goal: "BUILD_MUSCLE",
        experienceLevel: "BEGINNER",
      });

    expect(response.status).toBe(200);

    expect(tx.userProfile.updateMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: "user_a",
            onboardingCompletedAt: null,
          },
        })
      );

    expect(tx.goal.create)
      .toHaveBeenCalledWith({
        data: {
          userId: "user_a",
          type: "BUILD_MUSCLE",
        },
      });

    expect(db.user.findUniqueOrThrow)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: "user_a",
          },
        })
      );
  });
  // Test 10 (BUG-005): A goal saved on the web is closed.
  it("closes the goal that was active before onboarding", async () => {
    await request(app)
      .put("/api/onboarding")
      .send({
        goal: "LOSE_WEIGHT",
        experienceLevel: "BEGINNER",
      })
      .expect(200);

    expect(tx.goal.updateMany)
      .toHaveBeenCalledWith({
        where: {
          userId: "user_a",
          status: "ACTIVE",
          type: { not: "LOSE_WEIGHT" },
        },
        data: { status: "ABANDONED" },
      });

    expect(tx.goal.create)
      .toHaveBeenCalledWith({
        data: {
          userId: "user_a",
          type: "LOSE_WEIGHT",
        },
      });
  });

  // Test 11 (BUG-005): Older accounts can still have two active goals.
  it("asks for the newest active goal first", async () => {
    await request(app).get("/api/onboarding").expect(200);

    const { select } =
      db.user.findUniqueOrThrow.mock.calls[0]![0];

    expect(select.goals).toMatchObject({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
    });
  });
});
