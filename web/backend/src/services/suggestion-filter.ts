import { prisma } from "../db.js";
import type { ExperienceLevel } from "../generated/prisma/client.js";
import type { CatalogExercise } from "./exercises.js";
import { getLatestAnswers } from "./fitness-assessment.js";

const levels: ExperienceLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

/**
 * SCRUM-109. Keeps the exercises that fit the user's active goal, experience level and equipment, in
 * the order given. Bodyweight exercises need no equipment, so they fit everyone.
 * Nothing is suggested until both the goal and the answers are saved.
 */
export async function filterForUser(userId: string, catalog: CatalogExercise[]): Promise<CatalogExercise[]> {
  const [goal, answers] = await Promise.all([
    // Accounts from before BUG-005 can have two active goals. The newest wins, so the list never changes between requests.
    prisma.goal.findFirst({
      where: { userId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      select: { type: true },
    }),
    getLatestAnswers(userId),
  ]);
  if (!goal || !answers) return [];

  const userLevel = levels.indexOf(answers.experienceLevel);
  return catalog.filter(
    (exercise) =>
      exercise.goals.includes(goal.type) &&
      levels.indexOf(exercise.difficulty) <= userLevel &&
      exercise.equipment.every((item) => item === "BODYWEIGHT" || answers.equipment.includes(item)),
  );
}
