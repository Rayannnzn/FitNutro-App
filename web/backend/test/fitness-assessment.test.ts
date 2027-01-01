import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = { userId: string; version: number; answers: unknown; resultLevel: string; createdAt: number };

const { auth, rows, create } = vi.hoisted(() => ({ auth: vi.fn(), rows: [] as Row[], create: vi.fn() }));

vi.mock("@clerk/express", () => ({
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  getAuth: auth,
  clerkClient: {},
}));
// An in-memory table that honours the filter and the order, so a query without them fails these tests.
vi.mock("../src/db.js", () => ({
  prisma: {
    user: { findUnique: async ({ where }: { where: { id: string } }) => ({ id: where.id }) },
    fitnessAssessment: {
      create,
      findFirst: async ({ where, orderBy }: { where: { userId?: string }; orderBy?: { createdAt: string } }) => {
        const found = rows.filter((row) => !where.userId || row.userId === where.userId);
        if (orderBy?.createdAt === "desc") found.sort((a, b) => b.createdAt - a.createdAt);
        return found[0] ?? null;
      },
    },
  },
}));

const { app } = await import("../src/app.js");
const path = "/api/fitness-assessment";
const put = (body: object) => request(app).put(path).send(body);
const signIn = (userId: string) => auth.mockReturnValue({ isAuthenticated: true, userId });

const answers = { experienceLevel: "BEGINNER", equipment: ["BODYWEIGHT", "DUMBBELLS"], daysPerWeek: 3, sessionMinutes: 45 };

beforeEach(() => {
  vi.resetAllMocks();
  rows.length = 0;
  create.mockImplementation(async ({ data }: { data: Omit<Row, "createdAt"> }) => void rows.push({ ...data, createdAt: rows.length }));
  signIn("user_a");
});

describe("SCRUM-106 /api/fitness-assessment", () => {
  it("answers 401 when signed out and saves nothing", async () => {
    auth.mockReturnValue({ isAuthenticated: false, userId: null });
    await request(app).get(path).expect(401);
    await put(answers).expect(401);
    expect(create).not.toHaveBeenCalled();
  });

  it("answers 200 with null for a user without answers", async () => {
    const res = await request(app).get(path).expect(200);
    expect(res.text).toBe("null");
  });

  it("saves the answers, returns them and reads them back", async () => {
    expect((await put(answers).expect(200)).body).toEqual(answers);
    expect((await request(app).get(path).expect(200)).body).toEqual(answers);
    expect(create).toHaveBeenCalledWith({ data: { userId: "user_a", version: 1, answers, resultLevel: "BEGINNER" } });
  });

  it("adds a row on each save and reads the newest", async () => {
    const changed = { experienceLevel: "ADVANCED", equipment: ["BANDS"], daysPerWeek: 6, sessionMinutes: 20 };
    await put(answers).expect(200);
    await put(changed).expect(200);
    expect(rows).toHaveLength(2);
    expect((await request(app).get(path)).body).toEqual(changed);
  });

  it("keeps users apart, whatever user id the body names", async () => {
    expect((await put({ ...answers, userId: "user_b" }).expect(200)).body).toEqual(answers);
    signIn("user_b");
    expect((await request(app).get(path).expect(200)).text).toBe("null");

    await put({ ...answers, daysPerWeek: 5 }).expect(200);
    signIn("user_a");
    expect((await request(app).get(path)).body).toEqual(answers);
  });

  it("asks again when the saved answers no longer match the questions", async () => {
    rows.push({ userId: "user_a", version: 1, answers: { experienceLevel: "BEGINNER" }, resultLevel: "BEGINNER", createdAt: 0 });
    expect((await request(app).get(path).expect(200)).text).toBe("null");
  });

  it.each([
    ...["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((experienceLevel) => ({ experienceLevel })),
    ...[["BODYWEIGHT"], ["DUMBBELLS"], ["BANDS"], ["BANDS", "BODYWEIGHT", "DUMBBELLS"]].map((equipment) => ({ equipment })),
    ...[2, 3, 4, 5, 6].map((daysPerWeek) => ({ daysPerWeek })),
    ...[20, 35, 45, 60].map((sessionMinutes) => ({ sessionMinutes })),
  ])("accepts %j", async (change) => {
    await put({ ...answers, ...change }).expect(200);
  });

  it.each([
    ...[undefined, null, "", "beginner", "EXPERT", ["BEGINNER"]].map((value) => ["experienceLevel", value] as const),
    ...[undefined, null, [], "BODYWEIGHT", ["BARBELL"], ["BANDS", "BANDS"], ["BANDS", null]].map((value) => ["equipment", value] as const),
    ...[undefined, null, 1, 7, 2.5, "3"].map((value) => ["daysPerWeek", value] as const),
    ...[undefined, null, 0, 30, 61, "45"].map((value) => ["sessionMinutes", value] as const),
  ])("rejects %s = %j and saves nothing", async (field, value) => {
    const res = await put({ ...answers, [field]: value }).expect(400);
    expect(res.body).toEqual({ error: expect.stringContaining(field) });
    expect(create).not.toHaveBeenCalled();
  });

  it("rejects a request without a body", async () => {
    const res = await request(app).put(path).expect(400);
    expect(res.body).toEqual({ error: expect.any(String) });
  });
});
