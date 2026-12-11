# Architecture

Delivery order: **web first, mobile second**. This repo is the web version. The mobile app (Phase 2) will be a separate client on the same backend; nothing mobile lives here yet.

## Services

```
Browser ──> web/frontend (React + Vite :3000)      sign-in: Clerk
              │  REST  ${VITE_API_URL}/api/...   (Bearer session token)
              ▼
            web/backend (Express 5 + TS :4000)   /api/*   auth, users, uploads, DB
              │                      │
              │ Prisma 7             │ internal HTTP  ${AI_SERVICE_URL}/ai/...
              ▼                      ▼
            Neon Postgres 18       ai-service (FastAPI :8000)   /ai/*   LLM, plans, food images
```

Rules the layering enforces:

- The browser talks only to the backend. Only the backend talks to the AI service, so `LLM_API_KEY` lives only in `ai-service/.env`.
- Backend CORS allows only `allowedOrigins()` from `src/app.ts`, with credentials: `CLIENT_URL` (default `http://localhost:3000`) plus, on Vercel, the deployment's own URLs. The same list is the only set of origins whose Clerk session tokens are accepted.
- AI service CORS allows only `http://localhost:4000`.
- Every backend route is under `/api`; every AI route is under `/ai` except `GET /health`.

## Frontend (`web/frontend`)

React 19, Vite, Tailwind v4 (via `@tailwindcss/vite`), React Router 7, `@clerk/react`, oxlint.

- `src/main.tsx` mounts `App` inside `ClerkProvider` (colours taken from the theme tokens in `index.css`).
- `src/App.tsx` declares routes: `/`, `/sign-in/*`, `/sign-up/*`, and signed-in pages nested under `Protected` (currently `/dashboard`, a placeholder).
- Pages live in `src/pages/`; `src/components/` is empty.
- All HTTP goes through `api<T>(path)` in `src/lib/api.ts`: prepends `${VITE_API_URL}/api`, attaches the Clerk session token as a Bearer header, throws on non-2xx.

## Backend (`web/backend`)

Express 5, TypeScript, CommonJS (`"type": "commonjs"`; local imports keep the `.js` extension). There is no compile step of our own: `tsx` runs the source locally and Vercel compiles `src/index.ts` itself. The backend must not have a `build` script or a `dist/`, `build/` or `output/` folder; with those, Vercel ships that folder instead of its own build and every request crashes (`DECISIONS.md` #13, #14).

- `src/index.ts` loads dotenv and listens on `PORT`.
- `src/app.ts` wires, in this order: helmet, cors, morgan, `GET /api/health`, the Clerk webhook (needs the raw body, so it sits before `express.json`), `express.json`, `clerkMiddleware`, then `src/routes/index.ts` at `/api`.
- `src/db.ts` exports the one `PrismaClient` (driver adapter `@prisma/adapter-pg` over the pooled `DATABASE_URL`).
- `src/middleware/requireUser.ts` guards signed-in routes and sets `res.locals.user`.
- `src/services/users.ts` copies a Clerk user into `users` (`syncUser`) and removes a user with their photos (`deleteUser`).

| Route | Purpose |
|---|---|
| `GET /api/health` | Liveness |
| `POST /api/webhooks/clerk` | Signature-checked Clerk events: `user.created`, `user.updated`, `user.deleted` |
| `GET /api/users/me` | The signed-in user's row and profile |
| `POST /api/uploads/food` | Issues a short-lived Blob upload token for the user's own folder |

## Data, auth & storage

See `DECISIONS.md` #9 and #10.

| Layer | Pick | State |
|---|---|---|
| Database | Neon Postgres 18, project `FitNutro-App`, branch `dev`: one database for local work and the deployed site (`DECISIONS.md` #12) | Migrated |
| ORM | Prisma 7 (`prisma/schema.prisma`, `prisma.config.ts`, migrations in `prisma/migrations`) | Wired |
| Auth | Clerk app `FitNutro-App`: `@clerk/react` in the frontend, `@clerk/express` (`clerkMiddleware()` + `getAuth(req)`) in the backend | Wired; webhook endpoint is registered in Clerk after the first deploy |
| File storage | Vercel Blob, private store: backend issues upload tokens, browser uploads directly | Token route wired; store is created in the Vercel dashboard |
| Validation | Zod on every request body | Not installed yet; arrives with the first body route |

### Schema

32 tables, defined in `web/backend/prisma/schema.prisma`. Feature numbers are from `PRD.md`.

| Area | Tables | Features |
|---|---|---|
| Identity and access | `users`, `user_profiles`, `trainer_profiles`, `trainer_access` | 1–10, 59, 60 |
| Catalogs (admin) | `equipment`, `exercises`, `exercise_equipment`, `exercise_variations`, `foods`, `food_servings` | 11, 12, 29, 30, 41–43, 57, 58 |
| Preferences | `user_equipment`, `user_exercise_preferences`, `user_food_preferences` | 6, 8, 9 |
| GymIQ | `goals`, `fitness_assessments`, `workout_plans`, `plan_workouts`, `plan_exercises`, `scheduled_workouts`, `plan_suggestions` | 24–35, 49, 65–67 |
| RepWise and progress | `workout_sessions`, `session_exercises`, `session_sets` | 17–23, 47–51 |
| MacroLens | `food_scans`, `food_predictions`, `meals`, `meal_items` | 36–46, 53, 54 |
| Support, chat, notifications | `feedback`, `trainer_notes`, `chat_conversations`, `chat_messages`, `notifications` | 56, 60–64, 68 |

How it works:

- **Users.** `users.id` is the Clerk user id; every other id is a `uuid` from Postgres `uuidv7()`. `syncUser` always reads the current user from Clerk, so late or out-of-order webhooks cannot write stale data. `requireUser` creates a missing row on the first request, because a webhook can lag sign-up and never reaches localhost.
- **Deleting a user** cascades to everything they own. Their photos under `food/<userId>/` are deleted first.
- **Catalog rows** (`exercises`, `foods`, `equipment`) are deactivated with `isActive`, not deleted, while plans, sessions or meals refer to them.
- **Plans.** A plan is a weekly template (`plan_workouts`, `plan_exercises`). Activating it creates one `scheduled_workouts` row per planned date; that is what "missed", the calendar and planned-versus-done compare against. A finished workout is a `workout_sessions` row linked to its scheduled date.
- **Suggestions.** The AI and trainers never change an active plan. They write a `plan_suggestions` row (with `reasonCode` and the `reasonData` that produced it) or a `PROPOSED` plan; the user's accept action applies it and stamps `appliedAt`.
- **Meals.** `meal_items` copies calories and macros at log time, so a later catalog edit does not rewrite history.
- **Trainers** may read a user's data only through an `ACTIVE` `trainer_access` row, with separate switches for workouts and nutrition.
- **Days and times.** Timestamps are `timestamptz`; diary and schedule days are plain `date`.
- **`CHECK` constraints** (ranges, non-negative amounts, no self-grants) are hand-written SQL at the end of the migration.

## AI service (`ai-service`)

FastAPI, Python 3.12+, uvicorn.

- `app/main.py` creates the app, CORS, `GET /health`, and includes `app/routers/ai.py` (prefix `/ai`, currently empty).
- Dependencies: fastapi, uvicorn, pydantic-settings, python-dotenv. No LLM SDK installed yet.

## Environment

| Service | Variables |
|---|---|
| frontend | `VITE_API_URL` (leave empty for same-origin `/api`), `VITE_CLERK_PUBLISHABLE_KEY` |
| backend | `PORT`, `CLIENT_URL`, `AI_SERVICE_URL`, `DATABASE_URL` (Neon pooled), `DATABASE_URL_UNPOOLED` (Neon direct, migrations only), `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`, `BLOB_READ_WRITE_TOKEN` |
| ai-service | `PORT`, `LLM_API_KEY` |

On Vercel, `PORT` and `AI_SERVICE_URL` are provided by the platform and must not be set; `CLIENT_URL` is needed only for a custom domain.

## Not built yet

Feature routes and screens (profile, workouts, meals, catalogs, chat, admin and trainer portals), role and trainer-access guards, Zod validation, any AI endpoint, catalog seed data, the first deploy. See `TASKS.md`.
