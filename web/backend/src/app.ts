import { clerkMiddleware } from "@clerk/express";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { router } from "./routes/index.js";
import { webhooksRouter } from "./routes/webhooks.js";

/**
 * Origins our own frontend is served from. On Vercel these are the deployment's own URLs
 * (production, branch and preview), so nothing has to be set per deployment.
 */
export function allowedOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const vercel = [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_BRANCH_URL, env.VERCEL_URL].flatMap((host) =>
    host ? [`https://${host}`] : [],
  );
  if (env.CLIENT_URL) return [env.CLIENT_URL, ...vercel];
  return vercel.length ? vercel : ["http://localhost:3000"];
}

const origins = allowedOrigins();
if (
  process.env.NODE_ENV !== "production" &&
  process.env.EXPO_WEB_ORIGIN === "http://localhost:8081"
) {
  origins.push("http://localhost:8081");
}

export const app = express();

app.use(helmet());
app.use(cors({ origin: origins, credentials: true }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Before express.json(): webhook signatures are checked against the raw body.
app.use("/api/webhooks", webhooksRouter);

app.use(express.json());
// authorizedParties: only session tokens issued to our own frontend are accepted.
app.use(clerkMiddleware({ authorizedParties: origins }));

app.use("/api", router);
