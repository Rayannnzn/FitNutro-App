import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, tx, transaction } = vi.hoisted(() => ({
  auth: vi.fn(),
  tx: { $queryRaw: vi.fn(), goal: { updateMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() } },
  transaction: vi.fn(),
}));

vi.mock("@clerk/express", () => ({
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  getAuth: auth,
  clerkClient: {},
}));
vi.mock("../src/db.js", () => ({
  prisma: { user: { findUnique: async () => ({ id: "user_a" }) }, $transaction: transaction },
}));

const { app } = await import("../src/app.js");
const put = (body: object) => request(app).put("/api/goals").send(body);

beforeEach(() => {
  vi.resetAllMocks();
  auth.mockReturnValue({ isAuthenticated: true, userId: "user_a" });
  transaction.mockImplementation((run: (client: typeof tx) => unknown) => run(tx));
  tx.goal.findFirst.mockResolvedValue(null);
});

describe("SCRUM-103 PUT /api/goals", () => {
  it("answers 401 when signed out and saves nothing", async () => {
    auth.mockReturnValue({ isAuthenticated: false, userId: null });
    await put({ goal: "BUILD_MUSCLE" }).expect(401);
    expect(transaction).not.toHaveBeenCalled();
  });

  it.each(["BUILD_STRENGTH", "BUILD_MUSCLE", "LOSE_WEIGHT", "GENERAL_FITNESS", "IMPROVE_ENDURANCE", "IMPROVE_FLEXIBILITY"])(
    "saves %s for the signed-in user and retires the other goals",
    async (goal) => {
      const res = await put({ goal, userId: "user_b" }).expect(200);
      expect(res.body).toEqual({ goal });
      expect(tx.goal.updateMany).toHaveBeenCalledWith({
        where: { userId: "user_a", status: "ACTIVE", type: { not: goal } },
        data: { status: "ABANDONED" },
      });
      expect(tx.goal.create).toHaveBeenCalledWith({ data: { userId: "user_a", type: goal } });
    },
  );

  it("does not add a second row when the goal is already active", async () => {
    tx.goal.findFirst.mockResolvedValue({ id: "goal_1" });
    await put({ goal: "BUILD_MUSCLE" }).expect(200);
    expect(tx.goal.create).not.toHaveBeenCalled();
  });

  it.each([{}, { goal: "" }, { goal: null }, { goal: "build_muscle" }, { goal: ["BUILD_MUSCLE"] }, { goal: "toString" }])(
    "rejects %j with the supported goals",
    async (body) => {
      const res = await put(body).expect(400);
      expect(res.body.error).toContain("BUILD_MUSCLE");
      expect(transaction).not.toHaveBeenCalled();
    },
  );

  it("rejects a request without a body", async () => {
    await request(app).put("/api/goals").expect(400);
  });
});
