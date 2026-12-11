import { Router } from "express";
import { uploadsRouter } from "./uploads.js";
import { usersRouter } from "./users.js";

export const router = Router();

// Mount feature routers here.
router.use("/users", usersRouter);
router.use("/uploads", uploadsRouter);
