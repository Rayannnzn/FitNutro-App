# Testing

## Current state

Only the backend has a test runner.

```bash
cd web/backend  && npm test          # Vitest + supertest
cd web/backend  && npm run typecheck # tsc, emits nothing
cd web/frontend && npm run lint      # oxlint
cd web/frontend && npm run build     # tsc -b + vite build (type-checks)
```

### Backend tests (`web/backend/test/app.test.ts`)

They import `app` from `src/app.ts` and run with no network: Clerk, the database client and Blob are mocked.

| Covered | Expect |
|---|---|
| `allowedOrigins()` | localhost by default; the deployment's own URLs on Vercel, without localhost; `CLIENT_URL` added for a custom domain |
| `GET /api/users/me` signed out | 401 |
| `GET /api/users/me` signed in | 200 with the user's row |
| `POST /api/webhooks/clerk` with a bad signature | 400, nothing deleted |
| `POST /api/webhooks/clerk` correctly signed `user.deleted` | 200, user deleted |
| `POST /api/uploads/food` signed out | 401 |
| `POST /api/uploads/food` for another user's folder, or a path with `..` | 400 |
| `POST /api/uploads/food` for the user's own folder | 200 with a client token |

The correctly signed webhook test also guards the middleware order in `src/app.ts`: it fails if `express.json` ever runs before the webhook route.

## Smoke checks

With `npm run dev` running at the repo root:

| Check | Expect |
|---|---|
| `curl localhost:4000/api/health` | `{"status":"ok"}` |
| `curl localhost:4000/api/users/me` | 401 |
| `curl localhost:8000/health` | `{"status":"ok"}` |
| Open http://localhost:3000 | Landing page renders with a "Log in" link |
| Open http://localhost:3000/dashboard signed out | Redirects to `/sign-in` |
| Sign up at http://localhost:3000/sign-up | Lands on `/dashboard`, which shows your name and role; a row appears in `users` |
| http://localhost:8000/docs | FastAPI Swagger UI loads |

A Clerk development instance accepts test emails of the form `name+clerk_test@example.com` with the verification code `424242`.

## Still to set up

| Service | Runner | Scope |
|---|---|---|
| `web/frontend` | Vitest + React Testing Library | components, `lib/api.ts` |
| `ai-service` | pytest + FastAPI `TestClient` | routers, prompt builders |

There are no tests against a real database yet. When one is needed, point `DATABASE_URL` at a throwaway Neon branch.

## Rules

- Each feature router ships with at least one request-level test.
- AI endpoints are tested with the LLM call mocked; no network in unit tests.
- Safety rules from `PRD.md` (no medical diagnosis, plan changes need approval, trainer permission check) each get an explicit test.
- Phase 2 (mobile) adds its own suite in its own repo.
