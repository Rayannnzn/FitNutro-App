import { Router } from "express";
import { uploadsRouter } from "./uploads.js";
import { usersRouter } from "./users.js";
import onboardingRouter from "./onboarding.js";
import { goalsRouter } from "./goals.js";
import { exercisesRouter } from "./exercises.js";
import { fitnessAssessmentRouter } from "./fitness-assessment.js";

export const router = Router();

// Mount feature routers here.
router.use("/users", usersRouter);
router.use("/uploads", uploadsRouter);
router.use("/onboarding", onboardingRouter);
router.use("/goals", goalsRouter);
router.use("/exercises", exercisesRouter);
router.use("/fitness-assessment", fitnessAssessmentRouter);
