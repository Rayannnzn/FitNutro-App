import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { Router } from "express";
import { requireUser } from "../middleware/requireUser.js";

export const uploadsRouter = Router();

// The browser asks here for a short-lived token, then uploads the photo straight to the private Blob store.
uploadsRouter.post("/food", requireUser, async (req, res) => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: "Photo uploads are not configured" });
    return;
  }
  const folder = `food/${res.locals.user.id}/`;
  try {
    const result = await handleUpload({
      request: req,
      body: req.body as HandleUploadBody,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith(folder) || pathname.includes("..")) {
          throw new Error("Upload path must be inside your own folder");
        }
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});
