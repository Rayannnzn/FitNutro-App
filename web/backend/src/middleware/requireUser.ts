import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";
import { prisma } from "../db.js";
import type { User } from "../generated/prisma/client.js";
import { syncUser } from "../services/users.js";

declare global {
  namespace Express {
    interface Locals {
      user: User;
    }
  }
}

/** 401 unless signed in. Puts our user row on `res.locals.user`. */
export const requireUser: RequestHandler = async (req, res, next) => {
  const { isAuthenticated, userId } = getAuth(req);
  if (!isAuthenticated) {
    res.status(401).json({ error: "Not signed in" });
    return;
  }
  // The Clerk webhook can lag the first request after sign-up, and never reaches localhost, so create on demand.
  res.locals.user = (await prisma.user.findUnique({ where: { id: userId } })) ?? (await syncUser(userId));
  next();
};
