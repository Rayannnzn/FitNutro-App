import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { equipmentNames, exerciseCatalog } from "../src/data/exercise-catalog.js";

const { auth, findMany, filter, tx } = vi.hoisted(() => ({
  auth: vi.fn(),
  findMany: vi.fn(),
  filter: vi.fn(),
  tx: {
    equipment: { createMany: vi.fn(), findMany: vi.fn() },
    exercise: { createManyAndReturn: vi.fn() },
    exerciseEquipment: { createMany: vi.fn() },
  },
}));

vi.mock("@clerk/express", () => ({
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  getAuth: auth,
  clerkClient: {},
}));
vi.mock("../src/db.js", () => ({
  prisma: {
    user: { findUnique: async () => ({ id: "user_a" }) },
    exercise: { findMany },
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  },
}));
// The filter is SCRUM-109. Here it is a stand-in, so these tests stay valid once it is written.
vi.mock("../src/services/suggestion-filter.js", () => ({ filterForUser: filter }));

const { app } = await import("../src/app.js");
const { getExerciseCatalog, seedExercises } = await import("../src/services/exercises.js");

const row = (slug: string, equipment: string[] = [], extra = {}) => ({
  id: `id-${slug}`,
  slug,
  name: slug,
  primaryMuscle: "FULL_BODY",
  difficulty: "BEGINNER",
  instructions: ["Do it."],
  equipment: equipment.map((name) => ({ equipment: { name } })),
  ...extra,
});

beforeEach(() => {
  vi.resetAllMocks();
  auth.mockReturnValue({ isAuthenticated: true, userId: "user_a" });
  filter.mockImplementation(async (_userId: string, catalog: unknown[]) => catalog);
  findMany.mockResolvedValue([row("burpee"), row("dumbbell-row", ["Dumbbells"], { primaryMuscle: "BACK" })]);
});

describe("SCRUM-110 GET /api/exercises/suggestions", () => {
  const get = () => request(app).get("/api/exercises/suggestions");

  it("answers 401 when signed out", async () => {
    auth.mockReturnValue({ isAuthenticated: false, userId: null });
    await get().expect(401);
    expect(findMany).not.toHaveBeenCalled();
  });

  it("answers exactly the fields the screens read", async () => {
    const res = await get().expect(200);
    const shared = { difficulty: "BEGINNER", instructions: ["Do it."], reason: "Fits your goal, experience and equipment." };
    expect(res.body).toEqual([
      { id: "id-burpee", name: "burpee", primaryMuscle: "Full body", equipment: ["BODYWEIGHT"], ...shared },
      { id: "id-dumbbell-row", name: "dumbbell-row", primaryMuscle: "Back", equipment: ["DUMBBELLS"], ...shared },
    ]);
  });

  it("returns only what the filter keeps for the signed-in user", async () => {
    filter.mockResolvedValue([]);
    expect((await get().expect(200)).body).toEqual([]);
    expect(filter).toHaveBeenCalledWith("user_a", expect.any(Array));
  });
});

describe("exercise catalog from the database", () => {
  it("reads active exercises in a fixed order and adds their goals", async () => {
    const [burpee] = await getExerciseCatalog();
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { isActive: true }, orderBy: { name: "asc" } }));
    expect(burpee.goals).toEqual(["LOSE_WEIGHT", "IMPROVE_ENDURANCE", "GENERAL_FITNESS"]);
  });

  it.each([
    ["has no goals in the catalog", row("unknown-exercise")],
    ["needs unsupported equipment", row("burpee", ["Barbell"])],
    ["needs one supported and one unsupported item", row("burpee", ["Dumbbells", "Barbell"])],
    ["has no instructions", row("burpee", [], { instructions: [] })],
  ])("leaves out an exercise that %s", async (_name, bad) => {
    findMany.mockResolvedValue([bad]);
    expect(await getExerciseCatalog()).toEqual([]);
  });
});

describe("the built-in catalog", () => {
  it("has unique slugs and names, and instructions for each entry", () => {
    expect(new Set(exerciseCatalog.map((entry) => entry.slug)).size).toBe(exerciseCatalog.length);
    expect(new Set(exerciseCatalog.map((entry) => entry.name)).size).toBe(exerciseCatalog.length);
    expect(exerciseCatalog.every((entry) => entry.instructions.length > 0)).toBe(true);
  });

  const goals = ["BUILD_STRENGTH", "BUILD_MUSCLE", "LOSE_WEIGHT", "IMPROVE_ENDURANCE", "IMPROVE_FLEXIBILITY", "GENERAL_FITNESS"] as const;
  const kits = ["BODYWEIGHT", "DUMBBELLS", "BANDS"] as const;
  it.each(goals.flatMap((goal) => kits.map((kit) => [goal, kit] as const)))(
    "gives a beginner something for %s with only %s",
    (goal, kit) => {
      const wanted = kit === "BODYWEIGHT" ? [] : [kit];
      expect(
        exerciseCatalog.some(
          (entry) => entry.difficulty === "BEGINNER" && entry.goals.includes(goal) && String(entry.equipment) === String(wanted),
        ),
      ).toBe(true);
    },
  );
});

describe("seeding", () => {
  beforeEach(() => {
    tx.equipment.findMany.mockResolvedValue(Object.values(equipmentNames).map((name) => ({ id: `eq-${name}`, name })));
  });

  it("links equipment only for the exercises it added", async () => {
    tx.exercise.createManyAndReturn.mockResolvedValue([{ id: "new", slug: "goblet-squat" }, { id: "other", slug: "burpee" }]);
    expect(await seedExercises()).toBe(2);
    expect(tx.exerciseEquipment.createMany).toHaveBeenCalledWith({ data: [{ exerciseId: "new", equipmentId: "eq-Dumbbells" }] });
  });
});
