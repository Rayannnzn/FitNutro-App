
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

export const requireUser: RequestHandler = async (
  req,
  res,
  next
) => {
  // Prevent caching of protected account information.
  res.setHeader("Cache-Control", "no-store");

  try {
    const { isAuthenticated, userId } = getAuth(req);

    // Reject missing or invalid authentication.
    if (!isAuthenticated || !userId) {
      res.status(401).json({
        error: "Not signed in",
      });
      return;
    }

    // Retrieve the authenticated user from Neon.
    let user = await prisma.user.findUnique({
      where: { id: userId },
    });

    // Synchronize with Clerk if the user is missing.
    if (!user) {
      user = await syncUser(userId);
    }

    // Reject accounts that cannot be synchronized.
    if (!user) {
      res.status(401).json({
        error: "Not signed in",
      });
      return;
    }

    // Make the authenticated user available to routes.
    res.locals.user = user;

  } catch {
    // Do not expose credentials or internal errors.
    console.error("Authentication service failure");

    res.status(500).json({
      error: "Unable to authenticate user",
    });
    return;
  }

  next();
};
