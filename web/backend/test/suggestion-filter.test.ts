import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CatalogExercise } from "../src/services/exercises.js";
import type { FitnessAnswers } from "../src/services/fitness-assessment.js";

const { goal, assessment } = vi.hoisted(() => ({ goal: vi.fn(), assessment: vi.fn() }));
vi.mock("../src/db.js", () => ({
  prisma: { goal: { findFirst: goal }, fitnessAssessment: { findFirst: assessment } },
}));

const { filterForUser } = await import("../src/services/suggestion-filter.js");

const goals = ["BUILD_STRENGTH", "BUILD_MUSCLE", "LOSE_WEIGHT", "IMPROVE_ENDURANCE", "IMPROVE_FLEXIBILITY", "GENERAL_FITNESS"] as const;

const exercise = (id: string, change: Partial<CatalogExercise> = {}): CatalogExercise => ({
  id,
  name: id,
  primaryMuscle: "FULL_BODY",
  difficulty: "BEGINNER",
  equipment: ["BODYWEIGHT"],
  goals: [...goals],
  instructions: ["Do it."],
  ...change,
});

const saved = (change: Partial<FitnessAnswers> = {}) =>
  assessment.mockResolvedValue({
    answers: { experienceLevel: "ADVANCED", equipment: ["BODYWEIGHT", "DUMBBELLS", "BANDS"], daysPerWeek: 3, sessionMinutes: 45, ...change },
  });

const suggest = async (catalog: CatalogExercise[]) => (await filterForUser("user_a", catalog)).map(({ id }) => id);

beforeEach(() => {
  vi.resetAllMocks();
  goal.mockResolvedValue({ type: "BUILD_MUSCLE" });
  saved();
});

describe("SCRUM-109 filterForUser", () => {
  it.each(goals)("keeps only the exercises for %s", async (type) => {
    goal.mockResolvedValue({ type });
    expect(await suggest(goals.map((only) => exercise(only, { goals: [only] })))).toEqual([type]);
  });

  it.each([
    ["BEGINNER", ["BEGINNER"]],
    ["INTERMEDIATE", ["BEGINNER", "INTERMEDIATE"]],
    ["ADVANCED", ["BEGINNER", "INTERMEDIATE", "ADVANCED"]],
  ] as const)("gives %s that level and the lower ones", async (experienceLevel, expected) => {
    saved({ experienceLevel });
    const catalog = (["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const).map((difficulty) => exercise(difficulty, { difficulty }));
    expect(await suggest(catalog)).toEqual(expected);
  });

  it.each([
    [["BODYWEIGHT"], ["bodyweight"]],
    [["DUMBBELLS"], ["bodyweight", "dumbbells"]],
    [["BANDS"], ["bodyweight", "bands"]],
    [["BODYWEIGHT", "BANDS"], ["bodyweight", "bands"]],
    [["DUMBBELLS", "BANDS"], ["bodyweight", "dumbbells", "bands", "dumbbells and bands"]],
  ] as [FitnessAnswers["equipment"], string[]][])("with %j suggests bodyweight exercises and what needs nothing else", async (equipment, expected) => {
    saved({ equipment });
    expect(
      await suggest([
        exercise("bodyweight"),
        exercise("dumbbells", { equipment: ["DUMBBELLS"] }),
        exercise("bands", { equipment: ["BANDS"] }),
        exercise("dumbbells and bands", { equipment: ["DUMBBELLS", "BANDS"] }),
      ]),
    ).toEqual(expected);
  });

  it("needs the goal, the level and the equipment to fit at the same time", async () => {
    saved({ experienceLevel: "BEGINNER", equipment: ["BODYWEIGHT"] });
    expect(
      await suggest([
        exercise("wrong goal", { goals: ["LOSE_WEIGHT"] }),
        exercise("too hard", { difficulty: "INTERMEDIATE" }),
        exercise("missing equipment", { equipment: ["BANDS"] }),
      ]),
    ).toEqual([]);
  });

  it("suggests nothing without an active goal", async () => {
    goal.mockResolvedValue(null);
    expect(await suggest([exercise("a")])).toEqual([]);
  });

  it("suggests nothing without answers", async () => {
    assessment.mockResolvedValue(null);
    expect(await suggest([exercise("a")])).toEqual([]);
  });

  it("keeps the order and gives the same list each time", async () => {
    const catalog = [exercise("c"), exercise("a"), exercise("x", { goals: ["LOSE_WEIGHT"] }), exercise("b")];
    expect(await suggest(catalog)).toEqual(["c", "a", "b"]);
    expect(await suggest(catalog)).toEqual(["c", "a", "b"]);
  });

  it("reads the newest active goal and answers of the given user", async () => {
    await suggest([]);
    const newest = { orderBy: { createdAt: "desc" } };
    expect(goal).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "user_a", status: "ACTIVE" }, ...newest }));
    expect(assessment).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "user_a" }, ...newest }));
  });
});
