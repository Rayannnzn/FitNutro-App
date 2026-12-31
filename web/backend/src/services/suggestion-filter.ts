import type { CatalogExercise } from "./exercises.js";

/**
 * SCRUM-109 goes here: keep only the exercises that fit the user's saved goal, experience level and
 * equipment (saved by SCRUM-103 and SCRUM-106), without changing their order.
 *
 * Until then nothing is suggested. Returning the whole catalog would tell users that exercises they
 * cannot do fit their answers.
 */
export async function filterForUser(_userId: string, _catalog: CatalogExercise[]): Promise<CatalogExercise[]> {
  return [];
}
