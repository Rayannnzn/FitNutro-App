import { clerkMiddleware } from "@clerk/express";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { router } from "./routes/index.js";
import { webhooksRouter } from "./routes/webhooks.js";

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

export const app = express();

app.use(helmet());
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Before express.json(): webhook signatures are checked against the raw body.
app.use("/api/webhooks", webhooksRouter);

app.use(express.json());
// authorizedParties: only session tokens issued to our own frontend are accepted.
app.use(clerkMiddleware({ authorizedParties: [CLIENT_URL] }));

app.use("/api", router);
