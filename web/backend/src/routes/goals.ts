import { Router } from "express";
import { z } from "zod";
import { GoalType } from "../generated/prisma/enums.js";
import { requireUser } from "../middleware/requireUser.js";
import { setActiveGoal } from "../services/goals.js";

export const goalsRouter = Router();

const goalBody = z.object({ goal: z.enum(GoalType) });

// SCRUM-103. The saved goal is read back through GET /api/onboarding.
goalsRouter.put("/", requireUser, async (req, res) => {
  const body = goalBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: `Invalid fitness goal. Use one of: ${Object.values(GoalType).join(", ")}` });
    return;
  }

  await setActiveGoal(res.locals.user.id, body.data.goal);
  res.json({ goal: body.data.goal });
});
