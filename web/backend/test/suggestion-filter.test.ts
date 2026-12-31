import { expect, it } from "vitest";
import { filterForUser } from "../src/services/suggestion-filter.js";

// Replace with the real cases in SCRUM-109.
it("suggests nothing until the filters exist, rather than exercises that may not fit", async () => {
  const exercise = {
    id: "1", name: "Burpee", primaryMuscle: "FULL_BODY", difficulty: "ADVANCED",
    equipment: ["BODYWEIGHT"], goals: ["LOSE_WEIGHT"], instructions: ["Jump."],
  } as const;
  expect(await filterForUser("user_a", [{ ...exercise, equipment: [...exercise.equipment], goals: [...exercise.goals], instructions: [...exercise.instructions] }])).toEqual([]);
});
