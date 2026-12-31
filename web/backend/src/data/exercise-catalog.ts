import type { ExperienceLevel, GoalType, MuscleGroup } from "../generated/prisma/client.js";

/** The equipment choices of the fitness questionnaire. */
export type EquipmentOption = "BODYWEIGHT" | "DUMBBELLS" | "BANDS";

/** Rows of the `equipment` table. Bodyweight has none: an exercise without equipment is bodyweight. */
export const equipmentNames = { DUMBBELLS: "Dumbbells", BANDS: "Resistance bands" } as const;

export type CatalogEntry = {
  slug: string;
  name: string;
  primaryMuscle: MuscleGroup;
  difficulty: ExperienceLevel;
  equipment: (keyof typeof equipmentNames)[];
  goals: GoalType[];
  instructions: string[];
};

const STRENGTH: GoalType[] = ["BUILD_STRENGTH", "BUILD_MUSCLE", "GENERAL_FITNESS"];
const CONDITIONING: GoalType[] = ["LOSE_WEIGHT", "IMPROVE_ENDURANCE", "GENERAL_FITNESS"];
const FULL: GoalType[] = ["BUILD_STRENGTH", "BUILD_MUSCLE", "LOSE_WEIGHT", "IMPROVE_ENDURANCE", "GENERAL_FITNESS"];
const MOBILITY: GoalType[] = ["IMPROVE_FLEXIBILITY", "GENERAL_FITNESS"];

/**
 * SCRUM-110. `npm run db:seed-exercises` copies these into the database. Goals stay here, matched by
 * slug, because the `exercises` table has no column for them: never change the slug of a seeded entry.
 */
export const exerciseCatalog: CatalogEntry[] = [
  // Bodyweight
  { slug: "bodyweight-squat", name: "Bodyweight squat", primaryMuscle: "QUADS", difficulty: "BEGINNER", equipment: [], goals: FULL, instructions: ["Stand with feet shoulder-width apart.", "Sit back and down, keeping your chest up.", "Push through your feet to stand."] },
  { slug: "reverse-lunge", name: "Reverse lunge", primaryMuscle: "QUADS", difficulty: "BEGINNER", equipment: [], goals: FULL, instructions: ["Step one foot back.", "Lower until both knees are bent.", "Push off the front foot to return, then switch sides."] },
  { slug: "glute-bridge", name: "Glute bridge", primaryMuscle: "GLUTES", difficulty: "BEGINNER", equipment: [], goals: STRENGTH, instructions: ["Lie on your back with knees bent and feet flat.", "Lift your hips until your body is straight from shoulders to knees.", "Lower slowly."] },
  { slug: "incline-push-up", name: "Incline push-up", primaryMuscle: "CHEST", difficulty: "BEGINNER", equipment: [], goals: STRENGTH, instructions: ["Place your hands on a sturdy raised surface.", "Lower your chest towards it, keeping your body straight.", "Press back up."] },
  { slug: "marching-in-place", name: "Marching in place", primaryMuscle: "FULL_BODY", difficulty: "BEGINNER", equipment: [], goals: CONDITIONING, instructions: ["Stand tall.", "Lift one knee to hip height, then the other.", "Swing your arms and keep a steady pace."] },
  { slug: "standing-hamstring-stretch", name: "Standing hamstring stretch", primaryMuscle: "HAMSTRINGS", difficulty: "BEGINNER", equipment: [], goals: MOBILITY, instructions: ["Place one heel in front of you with the leg straight.", "Hinge at the hips until you feel a gentle stretch.", "Hold without bouncing, then switch sides."] },
  { slug: "push-up", name: "Push-up", primaryMuscle: "CHEST", difficulty: "INTERMEDIATE", equipment: [], goals: FULL, instructions: ["Start in a straight-arm plank.", "Lower your chest towards the floor.", "Press back up, keeping your body straight."] },
  { slug: "mountain-climber", name: "Mountain climber", primaryMuscle: "CORE", difficulty: "INTERMEDIATE", equipment: [], goals: CONDITIONING, instructions: ["Start in a straight-arm plank.", "Drive one knee towards your chest.", "Switch legs at a steady pace, keeping your hips low."] },
  { slug: "lunge-with-rotation", name: "Lunge with rotation", primaryMuscle: "FULL_BODY", difficulty: "INTERMEDIATE", equipment: [], goals: MOBILITY, instructions: ["Step into a long lunge and place both hands on the floor.", "Rotate your chest and reach one arm up.", "Return your hand to the floor, then switch sides."] },
  { slug: "pistol-squat", name: "Pistol squat", primaryMuscle: "QUADS", difficulty: "ADVANCED", equipment: [], goals: STRENGTH, instructions: ["Stand on one leg with the other held in front.", "Sit down slowly on the standing leg.", "Push through your whole foot to stand, then switch sides."] },
  { slug: "burpee", name: "Burpee", primaryMuscle: "FULL_BODY", difficulty: "ADVANCED", equipment: [], goals: CONDITIONING, instructions: ["Squat and place your hands on the floor.", "Jump your feet back to a plank, then forward again.", "Jump up and land softly."] },

  // Dumbbells
  { slug: "dumbbell-row", name: "Dumbbell row", primaryMuscle: "BACK", difficulty: "BEGINNER", equipment: ["DUMBBELLS"], goals: STRENGTH, instructions: ["Hinge forward with a flat back.", "Pull the dumbbell towards your hip.", "Lower it with control."] },
  { slug: "dumbbell-curl", name: "Dumbbell curl", primaryMuscle: "BICEPS", difficulty: "BEGINNER", equipment: ["DUMBBELLS"], goals: ["BUILD_MUSCLE"], instructions: ["Hold the dumbbells at your sides.", "Curl up without swinging.", "Lower slowly."] },
  { slug: "dumbbell-squat-to-press", name: "Dumbbell squat to press", primaryMuscle: "FULL_BODY", difficulty: "BEGINNER", equipment: ["DUMBBELLS"], goals: CONDITIONING, instructions: ["Hold light dumbbells at your shoulders.", "Squat down with your chest up.", "Stand and press the dumbbells overhead."] },
  { slug: "dumbbell-side-bend", name: "Dumbbell side bend", primaryMuscle: "CORE", difficulty: "BEGINNER", equipment: ["DUMBBELLS"], goals: MOBILITY, instructions: ["Stand tall with one light dumbbell at your side.", "Bend slowly towards the dumbbell until you feel a stretch.", "Return to standing, then switch sides."] },
  { slug: "goblet-squat", name: "Goblet squat", primaryMuscle: "QUADS", difficulty: "INTERMEDIATE", equipment: ["DUMBBELLS"], goals: FULL, instructions: ["Hold one dumbbell at your chest.", "Squat between your knees.", "Stand up tall."] },
  { slug: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", primaryMuscle: "HAMSTRINGS", difficulty: "INTERMEDIATE", equipment: ["DUMBBELLS"], goals: STRENGTH, instructions: ["Hold the dumbbells in front of your thighs.", "Push your hips back with a flat back.", "Squeeze your glutes to stand."] },
  { slug: "bulgarian-split-squat", name: "Bulgarian split squat", primaryMuscle: "QUADS", difficulty: "ADVANCED", equipment: ["DUMBBELLS"], goals: STRENGTH, instructions: ["Rest your back foot on a low bench.", "Lower straight down.", "Push through the front foot to stand."] },

  // Resistance bands
  { slug: "band-pull-apart", name: "Band pull-apart", primaryMuscle: "SHOULDERS", difficulty: "BEGINNER", equipment: ["BANDS"], goals: STRENGTH, instructions: ["Hold the band at chest height.", "Pull it apart until it touches your chest.", "Return slowly."] },
  { slug: "band-squat", name: "Band squat", primaryMuscle: "QUADS", difficulty: "BEGINNER", equipment: ["BANDS"], goals: FULL, instructions: ["Stand on the band and hold the ends at your shoulders.", "Squat down with your chest up.", "Stand against the band."] },
  { slug: "band-hamstring-stretch", name: "Band hamstring stretch", primaryMuscle: "HAMSTRINGS", difficulty: "BEGINNER", equipment: ["BANDS"], goals: MOBILITY, instructions: ["Lie on your back and loop the band around one foot.", "Raise that leg until you feel a gentle stretch.", "Hold, then switch sides."] },
  { slug: "band-chest-press", name: "Band chest press", primaryMuscle: "CHEST", difficulty: "INTERMEDIATE", equipment: ["BANDS"], goals: STRENGTH, instructions: ["Pass the band behind your upper back and hold the ends.", "Press forward until your arms are straight.", "Return slowly."] },
  { slug: "band-resisted-push-up", name: "Band-resisted push-up", primaryMuscle: "CHEST", difficulty: "ADVANCED", equipment: ["BANDS"], goals: STRENGTH, instructions: ["Pass the band across your upper back and hold the ends under your hands.", "Lower your chest towards the floor.", "Press up against the band."] },
];
