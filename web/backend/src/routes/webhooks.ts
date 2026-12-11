import { verifyWebhook } from "@clerk/express/webhooks";
import express, { Router } from "express";
import { deleteUser, syncUser } from "../services/users.js";

export const webhooksRouter = Router();

// Needs the raw body: the signature is computed over the exact bytes Clerk sent.
webhooksRouter.post("/clerk", express.raw({ type: "application/json" }), async (req, res) => {
  let evt;
  try {
    evt = await verifyWebhook(req);
  } catch {
    res.status(400).json({ error: "Invalid webhook signature" });
    return;
  }

  if (evt.type === "user.created" || evt.type === "user.updated") await syncUser(evt.data.id);
  else if (evt.type === "user.deleted" && evt.data.id) await deleteUser(evt.data.id);

  res.json({ received: true });
});
