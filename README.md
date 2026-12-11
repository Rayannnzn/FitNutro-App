# FitNutro

AI-powered fitness & nutrition web app.

```
Browser ──> web/frontend (React + Vite :3000)      sign-in: Clerk
              │  REST (VITE_API_URL)
              ▼
            web/backend (Express + TS :4000)  ── auth, users, workouts, meals
              │                      │
              │ Prisma               │ internal HTTP (AI_SERVICE_URL)
              ▼                      ▼
            Neon Postgres          ai-service (FastAPI :8000)  ── LLM / AI features
```

The frontend only talks to the backend, so AI keys stay server-side.

## Run
Requires Node 22.12+ and [uv](https://docs.astral.sh/uv/) (uv fetches Python 3.12 for the AI service).

```bash
npm install    # installs frontend, backend, and ai-service (.venv) deps
npm run dev    # starts all three
```

Or run each service separately:

| Service  | Dir            | Command                                       |
|----------|----------------|-----------------------------------------------|
| Frontend | `web/frontend` | `npm run dev`                                 |
| Backend  | `web/backend`  | `npm run dev`                                 |
| AI       | `ai-service`   | `uvicorn app.main:app --reload --port 8000`  |

Copy each `.env.example` to `.env` first, then fill in:

| Value | Where it comes from | Goes in |
|---|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon project `FitNutro-App`, branch `dev`: the pooled and the direct connection string | `web/backend/.env` |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk app `FitNutro-App`, API keys | `web/backend/.env` |
| `VITE_CLERK_PUBLISHABLE_KEY` | The same publishable key | `web/frontend/.env` |
| `BLOB_READ_WRITE_TOKEN` | A Vercel Blob store created with **private** access | `web/backend/.env` |

| Service    | URL                          |
|------------|------------------------------|
| Frontend   | http://localhost:3000        |
| Backend    | http://localhost:4000/api/health |
| AI service | http://localhost:8000/health (docs at `/docs`) |

## Database
There is one database for everything: the Neon branch `dev`. Local development and the deployed site both use it, so local work needs a network connection and changes the live data.

The schema is `web/backend/prisma/schema.prisma`. Run these inside `web/backend`:

| Command | Does |
|---|---|
| `npm run db:migrate -- --name <what-changed>` | Creates a migration, applies it to the database, regenerates the client |
| `npm test` | Backend tests |

If `db:migrate` ever offers to **reset** the database, answer no: a reset deletes all data.

## Deploy (Vercel)
`vercel.json` deploys the three services as one project. Set these in the Vercel project's environment variables, with the same values as your local `.env` files:

| Variable | Used by |
|---|---|
| `DATABASE_URL` | backend |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET` | backend |
| `BLOB_READ_WRITE_TOKEN` | backend (already present if the Blob store is connected to the project) |
| `VITE_CLERK_PUBLISHABLE_KEY` | frontend, at build time |
| `LLM_API_KEY` | ai-service |

Do **not** set `PORT` or `AI_SERVICE_URL` there (Vercel provides both). Set `CLIENT_URL` only for a custom domain; the backend already accepts the deployment's own URLs. After the first deploy, point the Clerk webhook endpoint at `https://<your-domain>/api/webhooks/clerk`.

Full stack and hosting: `DECISIONS.md` #9, #10 and #12.
