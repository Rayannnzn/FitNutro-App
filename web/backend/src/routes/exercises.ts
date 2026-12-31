import { Router } from "express";
import { requireUser } from "../middleware/requireUser.js";
import { getExerciseCatalog, type CatalogExercise } from "../services/exercises.js";
import { filterForUser } from "../services/suggestion-filter.js";

export const exercisesRouter = Router();

/** FULL_BODY -> "Full body": the screens show this text as it is. */
function muscleLabel(muscle: CatalogExercise["primaryMuscle"]) {
  const words = muscle.replaceAll("_", " ").toLowerCase();
  return words[0].toUpperCase() + words.slice(1);
}

// SCRUM-110. An empty list means no exercise fits.
exercisesRouter.get("/suggestions", requireUser, async (_req, res) => {
  const suitable = await filterForUser(res.locals.user.id, await getExerciseCatalog());

  res.json(
    suitable.map(({ id, name, primaryMuscle, difficulty, equipment, instructions }) => ({
      id,
      name,
      primaryMuscle: muscleLabel(primaryMuscle),
      difficulty,
      equipment,
      instructions,
      reason: "Fits your goal, experience and equipment.",
    })),
  );
});
