import { z } from "zod";
import { prisma } from "../db.js";
import { ExperienceLevel } from "../generated/prisma/enums.js";

export const fitnessAnswers = z.object({
  experienceLevel: z.enum(ExperienceLevel),
  equipment: z
    .array(z.enum(["BODYWEIGHT", "DUMBBELLS", "BANDS"]))
    .min(1)
    .refine((items) => new Set(items).size === items.length, "Duplicates are not allowed"),
  daysPerWeek: z.literal([2, 3, 4, 5, 6]),
  sessionMinutes: z.literal([20, 35, 45, 60]),
});

export type FitnessAnswers = z.infer<typeof fitnessAnswers>;

/** Null when the user has no answers, or when the saved ones no longer match the questions: they are then asked again. */
export async function getLatestAnswers(userId: string): Promise<FitnessAnswers | null> {
  const row = await prisma.fitnessAssessment.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { answers: true },
  });
  return fitnessAnswers.safeParse(row?.answers).data ?? null;
}

/** Adds a row each time, so earlier answers are kept. */
export async function saveAnswers(userId: string, answers: FitnessAnswers): Promise<void> {
  await prisma.fitnessAssessment.create({
    data: { userId, version: 1, answers, resultLevel: answers.experienceLevel },
  });
}
