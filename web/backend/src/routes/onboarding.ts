
import { Router } from "express";
import { prisma } from "../db.js";
import { requireUser } from "../middleware/requireUser.js";

const router = Router();

const goals = [
  "LOSE_WEIGHT",
  "BUILD_MUSCLE",
  "BUILD_STRENGTH",
  "IMPROVE_ENDURANCE",
  "IMPROVE_FLEXIBILITY",
  "GENERAL_FITNESS",
] as const;

const levels = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
] as const;

type Goal = (typeof goals)[number];
type Level = (typeof levels)[number];

function isValidGoal(value: unknown): value is Goal {
  return goals.some((goal) => goal === value);
}

function isValidLevel(value: unknown): value is Level {
  return levels.some((level) => level === value);
}

// Retrieve saved onboarding information
async function getSetup(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      profile: {
        select: {
          experienceLevel: true,
          onboardingCompletedAt: true,
        },
      },
      goals: {
        where: { status: "ACTIVE" },
        select: { type: true },
      },
    },
  });

  return {
    completed: !!user.profile?.onboardingCompletedAt,
    completedAt: user.profile?.onboardingCompletedAt ?? null,
    experienceLevel: user.profile?.experienceLevel ?? null,
    goals: user.goals.map((goal) => goal.type),
  };
}

// GET: Retrieve onboarding status
router.get("/", requireUser, async (req, res) => {
  const userId = res.locals.user.id;

  const setup = await getSetup(userId);

  res.json(setup);
});

// PUT: Save onboarding and mark it completed
router.put("/", requireUser, async (req, res) => {
  const userId = res.locals.user.id;

  const { goal, experienceLevel } = req.body ?? {};

  if (!isValidGoal(goal)) {
    res.status(400).json({
      error: "Invalid fitness goal",
    });
    return;
  }

  if (!isValidLevel(experienceLevel)) {
    res.status(400).json({
      error: "Invalid experience level",
    });
    return;
  }

  await prisma.$transaction(async (tx) => {
    // Create profile if it does not exist
    await tx.userProfile.createMany({
      data: [{
        userId,
        preferredDays: [],
      }],
      skipDuplicates: true,
    });

    // Complete onboarding only once
    const updated = await tx.userProfile.updateMany({
      where: {
        userId,
        onboardingCompletedAt: null,
      },
      data: {
        experienceLevel,
        onboardingCompletedAt: new Date(),
      },
    });

    if (updated.count === 0) return;

    // Avoid creating duplicate active goals
    const existingGoal = await tx.goal.findFirst({
      where: {
        userId,
        type: goal,
        status: "ACTIVE",
      },
    });

    if (!existingGoal) {
      await tx.goal.create({
        data: {
          userId,
          type: goal,
          status: "ACTIVE",
        },
      });
    }
  });

  const setup = await getSetup(userId);

  res.json(setup);
});

export default router;
