import { z } from "zod";
import { equipmentNames, exerciseCatalog, type EquipmentOption } from "../data/exercise-catalog.js";
import { prisma } from "../db.js";
import { ExperienceLevel, GoalType, MuscleGroup } from "../generated/prisma/enums.js";

const catalogExercise = z.object({
  id: z.string(),
  name: z.string().min(1),
  primaryMuscle: z.enum(MuscleGroup),
  difficulty: z.enum(ExperienceLevel),
  equipment: z.array(z.enum(["BODYWEIGHT", "DUMBBELLS", "BANDS"])).min(1),
  goals: z.array(z.enum(GoalType)).min(1),
  instructions: z.array(z.string().min(1)).min(1),
});

export type CatalogExercise = z.infer<typeof catalogExercise>;

const goalsBySlug = new Map(exerciseCatalog.map((entry) => [entry.slug, entry.goals]));
const optionByName = new Map<string, EquipmentOption>(
  Object.entries(equipmentNames).map(([option, name]) => [name, option as EquipmentOption]),
);

/**
 * Active exercises with their goal, level and equipment, always in the same order. An exercise that is
 * incomplete, or needs equipment the questionnaire does not offer, is left out.
 */
export async function getExerciseCatalog(): Promise<CatalogExercise[]> {
  const rows = await prisma.exercise.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      primaryMuscle: true,
      difficulty: true,
      instructions: true,
      equipment: { select: { equipment: { select: { name: true } } } },
    },
  });

  return rows.flatMap(({ slug, equipment, ...row }) => {
    const parsed = catalogExercise.safeParse({
      ...row,
      goals: goalsBySlug.get(slug),
      equipment: equipment.length ? equipment.map((item) => optionByName.get(item.equipment.name)) : ["BODYWEIGHT"],
    });
    return parsed.success ? [parsed.data] : [];
  });
}

/** Adds the catalog entries that are missing. Existing rows, including edited or deactivated ones, are not touched. */
export async function seedExercises(): Promise<number> {
  return prisma.$transaction(
    async (tx) => {
      await tx.equipment.createMany({
        data: Object.values(equipmentNames).map((name) => ({ name })),
        skipDuplicates: true,
      });
      const equipment = await tx.equipment.findMany({ where: { name: { in: Object.values(equipmentNames) } } });
      const equipmentId = new Map(equipment.map((item) => [item.name, item.id]));

      // Returns only the rows it inserted.
      const added = await tx.exercise.createManyAndReturn({
        data: exerciseCatalog.map(({ equipment: _equipment, goals: _goals, ...exercise }) => exercise),
        skipDuplicates: true,
        select: { id: true, slug: true },
      });
      const exerciseId = new Map(added.map((item) => [item.slug, item.id]));

      await tx.exerciseEquipment.createMany({
        data: exerciseCatalog.flatMap((entry) => {
          const id = exerciseId.get(entry.slug);
          return id
            ? entry.equipment.map((option) => ({ exerciseId: id, equipmentId: equipmentId.get(equipmentNames[option])! }))
            : [];
        }),
      });
      return added.length;
    },
    { timeout: 30_000 },
  );
}
