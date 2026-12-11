import { Router } from "express";
import { prisma } from "../db.js";
import { requireUser } from "../middleware/requireUser.js";

export const usersRouter = Router();

usersRouter.get("/me", requireUser, async (_req, res) => {
  const profile = await prisma.userProfile.findUnique({ where: { userId: res.locals.user.id } });
  res.json({ ...res.locals.user, profile });
});
