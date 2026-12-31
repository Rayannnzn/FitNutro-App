# [CLAUDE.md](http://CLAUDE.md)

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

Three services, strictly layered. The browser talks only to the backend; only the backend talks to the AI service, so LLM keys never leave `ai-service/.env`.

| Service | Dir | Stack | Port | Route prefix |
|---|---|---|---|---|
| Frontend | `web/frontend` | React 19, Vite, Tailwind v4, React Router 7, Clerk (`@clerk/react`) | 3000 | — |
| Backend | `web/backend` | Express 5, TypeScript compiled to CommonJS, Prisma 7, Clerk (`@clerk/express`), Vercel Blob | 4000 | `/api` |
| AI service | `ai-service` | FastAPI, Python 3.12+ | 8000 | `/ai` (+ `/health`) |
| Postgres | Neon | Postgres 18, project `FitNutro-App` | — | — |

Backend CORS allows `CLIENT_URL` only; AI service CORS allows only `http://localhost:4000`.

- **Docker is for local development only** (`DECISIONS.md` #15): `docker compose up --build -V` starts all services with hot reload, using each service's `.env`. Keep the `Dockerfile.dev` names, and never add a Postgres container or an automatic migration.
- **One database for everything** (`DECISIONS.md` #12): the Neon branch `dev`, used by local development and by the deployed site. The Neon default branch `production` is empty and unused. This is a university project: do not add a dev/production split or other environment separation unless asked.
- **Stack (`DECISIONS.md` #9):** Neon Postgres, Prisma 7 ORM, Clerk auth, Vercel Blob (private store) for food photos. Validate request bodies with Zod (example: `src/routes/goals.ts`). Access control stays in Express; trainer permissions live in our own tables.
- **Delivery order: web first, mobile second.** This repo is the web version. `PRD.md` describes the platform as mobile-first, but implementation starts with the web portal; `MOBILE`-only features are deferred until the web version is done, so do not scaffold mobile code here.
- Product requirements live in `PRD.md` (76 numbered features, labelled `MOBILE`, `MOBILE + WEB`, `WEB ADMIN/TRAINER`). Hard rules from it: workout-plan changes are suggestions the user must approve; nutrition values are estimates; the chatbot gives no medical diagnoses; trainers only see users who granted permission.

## Database

- Schema: `web/backend/prisma/schema.prisma` (32 models; its header comment lists the conventions). Generated client: `web/backend/src/generated/prisma` (gitignored, rebuilt by `postinstall`). Import the client only through `prisma` from `src/db.ts`.
- `users.id` is the Clerk user id. Rows are created by `syncUser()` in `src/services/users.ts`, called from the Clerk webhook and from `requireUser` on a first request.
- `CHECK` constraints are hand-written SQL at the end of the migration files; Prisma's schema cannot express them. Keep that pattern when adding one.
- Rules the schema enforces, do not work around them: the AI and trainers write `PlanSuggestion` rows or `PROPOSED` plans, never a user's active plan; `MealItem` stores a nutrition snapshot; trainer reads need an `ACTIVE` `TrainerAccess` row; catalog rows (`Exercise`, `Food`, `Equipment`) are deactivated with `isActive`, not deleted.
- Pin Prisma packages to `@7`: the `prisma` package's `latest` tag points at an 8.0 prerelease.

## Extension points

- **Backend routes**: mount feature routers in `web/backend/src/routes/index.ts`. `src/app.ts` holds middleware (helmet, cors, morgan, the Clerk webhook, json, `clerkMiddleware`) and `/api/health`; `src/index.ts` only calls `listen`. Layout: `routes/`, `services/`, `middleware/` (`controllers/` is empty). Keep the `.js` extension on local imports.
- **Never add a `build` or `vercel-build` script to `web/backend`, and never create `dist/`, `build/` or `output/` there** (`DECISIONS.md` #14). Vercel compiles `src/index.ts` itself. If a build script runs and one of those folders exists, Vercel ships that folder instead, with `node_modules` in a different place, and every API request crashes (`Cannot find module ...` at `/var/task/app.js`). Type-check with `npm run typecheck`.
- **The backend is CommonJS** (`"type": "commonjs"` in `web/backend/package.json`, `moduleFormat = "cjs"` in the Prisma generator; `DECISIONS.md` #13). Keep it: no top-level `await` or `import.meta` in `web/backend/src`.
- **Signed-in routes**: put `requireUser` from `src/middleware/requireUser.ts` on the route. It returns 401 when signed out and sets `res.locals.user` to our `User` row. There are no role or trainer-access guards yet; write them with the first admin or trainer route.
- **Uploads**: `POST /api/uploads/food` issues a Blob client token limited to `food/<userId>/`, images, 10 MB. Do not rely on Blob's upload-completed callback (it cannot reach localhost); confirm a file with `head()` before saving a row that points at it.
- **AI endpoints**: add to the router in `ai-service/app/routers/ai.py`; `app/main.py` includes it.
- **Frontend API calls**: use `api<T>(path)` from `web/frontend/src/lib/api.ts`. It prepends `${VITE_API_URL}/api`, attaches the Clerk session token as a Bearer header, and throws on non-2xx. Pages go in `src/pages/`, routes are declared in `src/App.tsx`; nest signed-in pages under the `Protected` route there.

## Commands

Copy each service's `.env.example` to `.env` first.

| Service | Command (run inside the service dir) |
|---|---|
| Frontend dev | `npm run dev` |
| Frontend build / lint | `npm run build` (tsc -b + vite build) / `npm run lint` (oxlint) |
| Backend dev | `npm run dev` (tsx watch) |
| Backend type-check | `npm run typecheck` (tsc, emits nothing) |
| Backend tests | `npm test` (Vitest + supertest, `web/backend/test/`) |
| Schema change | `npm run db:migrate -- --name <what-changed>` (migrates the one shared database, regenerates the client). Never accept a database **reset** prompt: it deletes the live data. |
| Exercise catalog | `npm run db:seed-exercises` (adds missing entries of `src/data/exercise-catalog.ts` to the one shared database; never edits existing rows) |
| AI service | `python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt`, then `uvicorn app.main:app --reload --port 8000` |

`docker compose up --build -V` at the repo root starts everything including mobile; `npm run dev` there starts the three web services without Docker. Only the backend has tests.

## Environment variables

| Service | Vars |
|---|---|
| Frontend | `VITE_API_URL` (optional; empty means same-origin `/api`, which Vite proxies to `:4000` in dev and Vercel routes to the backend), `VITE_CLERK_PUBLISHABLE_KEY` |
| Backend | `PORT`, `CLIENT_URL`, `AI_SERVICE_URL`, `DATABASE_URL` (Neon pooled, used by the app), `DATABASE_URL_UNPOOLED` (Neon direct, used by Prisma migrations), `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`, `BLOB_READ_WRITE_TOKEN` |
| AI service | `PORT`, `LLM_API_KEY` |

The backend accepts requests and Clerk session tokens only from `allowedOrigins()` in `src/app.ts`: `CLIENT_URL` (default `http://localhost:3000`) plus, on Vercel, the deployment's own URLs. On Vercel do not set `PORT` or `AI_SERVICE_URL`, and set `CLIENT_URL` only for a custom domain. `.env.example` files are committed templates: never put real values in them.

On Vercel (`vercel.json`, Services), `AI_SERVICE_URL` is injected by a service binding (backend → ai-service); never set it in Vercel env settings. The AI service has no public route.
