import { Router } from "express";
import { requireUser } from "../middleware/requireUser.js";
import { fitnessAnswers, getLatestAnswers, saveAnswers } from "../services/fitness-assessment.js";

export const fitnessAssessmentRouter = Router();

// SCRUM-106. A user without answers gets null, not a 404: the screens treat any error as a failed load.
fitnessAssessmentRouter.get("/", requireUser, async (_req, res) => {
  res.json(await getLatestAnswers(res.locals.user.id));
});

fitnessAssessmentRouter.put("/", requireUser, async (req, res) => {
  const body = fitnessAnswers.safeParse(req.body);
  if (!body.success) {
    const { path, message } = body.error.issues[0];
    res.status(400).json({ error: `Invalid ${String(path[0] ?? "request body")}. ${message}` });
    return;
  }

  await saveAnswers(res.locals.user.id, body.data);
  res.json(body.data);
});
