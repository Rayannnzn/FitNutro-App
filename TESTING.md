# Testing

## Current state

Only the backend has a test runner. Run these commands from the repository root:

```bash
npm --prefix web/backend test          # Vitest + supertest
npm --prefix web/backend run typecheck # tsc, emits nothing
npm --prefix web/frontend run lint     # oxlint
npm --prefix web/frontend run build    # tsc -b + vite build (type-checks)
```

### Backend tests (`web/backend/test/app.test.ts`)

They import `app` from `src/app.ts` and run with no network: Clerk, the database client and Blob are mocked.

| Covered | Expect |
|---|---|
| `allowedOrigins()` | localhost by default; the deployment's own URLs on Vercel, without localhost; `CLIENT_URL` added for a custom domain |
| `GET /api/users/me` signed out | 401 |
| `GET /api/users/me` signed in | 200 with the user's row |
| `GET /api/users/me` with a session for a deleted Clerk user and no local user row | 401 with JSON error `{"error":"Not signed in"}`; no database upsert |
| `POST /api/webhooks/clerk` with a bad signature | 400, nothing deleted |
| `POST /api/webhooks/clerk` correctly signed `user.deleted` | 200, user deleted |
| `POST /api/uploads/food` signed out | 401 |
| `POST /api/uploads/food` for another user's folder, or a path with `..` | 400 |
| `POST /api/uploads/food` for the user's own folder | 200 with a client token |

The correctly signed webhook test also guards the middleware order in `src/app.ts`: it fails if `express.json` ever runs before the webhook route.

### Registration tests (`web/backend/test/registration.test.ts`)

Added for SCRUM-14 — User Registration.

These tests verify the Clerk-to-Neon user synchronization mechanism through the existing Express backend. Clerk, Prisma and external storage operations are mocked.

| Test scenario | Expected result |
|---|---|
| Newly registered user accesses `/api/users/me` | 200; missing user is synchronized |
| Existing user accesses `/api/users/me` | 200; no unnecessary synchronization |
| Correctly signed `user.created` webhook | 200; user details are passed to Prisma upsert |
| Correctly signed `user.updated` webhook | 200; updated user details are synchronized |
| Clerk API failure | 500; no database upsert occurs |
| Database synchronization failure | 500; profile retrieval does not proceed |
| Late `user.created` webhook for a deleted Clerk user | 200 with `{"received":true}`; no database upsert or deletion |
| Late `user.updated` webhook for a deleted Clerk user | 200 with `{"received":true}`; no database upsert or deletion |

#### Registration configuration

- First and last name collection is enabled and required in the shared Clerk development instance.
- Email and password authentication are retained.
- The observed minimum password length is 15 characters.
- Clerk manages authentication and password storage.
- Neon stores application-specific user information.
- No database schema changes or migrations were required.

#### Initial developer verification — 2026-12-14

Results recorded before the deleted-user synchronization fix:

- Manual registration testing: 9 of 9 passed.
- Original automated backend tests: 10 of 10 passed.
- Initial registration tests: 6 of 6 passed.
- Initial complete automated backend suite: 16 of 16 passed, including after test grouping and formatting corrections.
- Backend TypeScript checking: passed.
- Frontend linting: 0 warnings and 0 errors.
- Frontend production build: passed, with a non-blocking bundle-size warning.

### Registration synchronization fix (SCRUM-14)

#### Problem

When Clerk had already deleted a user, `syncUser()` could propagate a 404 error while processing a delayed `user.created` or `user.updated` webhook or a request from a still-authenticated session requiring user synchronization. This could cause a webhook delivery to be treated as unsuccessful or an authenticated API request to receive a 404 instead of a 401 JSON response.

#### Implementation

- `web/backend/src/services/users.ts`: `syncUser()` returns `null` when the Clerk user lookup throws an error with HTTP status 404. Other errors are rethrown. No user upsert is attempted when the user is missing.
- `web/backend/src/middleware/requireUser.ts`: resolves the local user row or synchronizes it on demand; returns HTTP 401 with `{"error":"Not signed in"}` if synchronization returns `null`. Valid users continue through the middleware.
- The existing webhook route requires no modification: it acknowledges late creation and update events with HTTP 200 when synchronization returns `null`.
- Existing user deletion functionality is preserved.
- No database schema changes, migrations or new dependencies.

#### Regression tests

| ID | Test file | Scenario | Expected result | Result |
|---|---|---|---|---|
| AT-11 | `app.test.ts` | Deleted Clerk user with no local database record | 401; JSON error; no upsert | Passed |
| AT-12 | `registration.test.ts` | Late `user.created` webhook for deleted user | 200; acknowledged without upsert or deletion | Passed |
| AT-13 | `registration.test.ts` | Late `user.updated` webhook for deleted user | 200; acknowledged without upsert or deletion | Passed |

#### Final backend verification — 2026-12-14

Latest local Vitest run (v5.1.2, started at 21:19:26 local time):

| Verification | Result |
|---|---|
| Original backend tests | 10/10 passed |
| Initial registration tests | 6/6 passed |
| Additional deleted-user regression tests | 3/3 passed |
| `app.test.ts` | 11/11 passed |
| `registration.test.ts` | 8/8 passed |
| Complete backend test suite | 19/19 passed |
| Test files | 2/2 passed |
| Failed tests | 0 |
| Test run duration | 3.96 s |
| Backend TypeScript checking | Passed, no errors reported |
| `git diff --check` (four code/test files, before this documentation update) | Passed |

The earlier frontend lint and production build results remain historical verification results; neither was rerun after this backend-only fix. Rerun the backend suite and typecheck after further code changes, and check the staged diff before committing.

#### Limitations

- Automated registration tests use mocked external services. Live Clerk-to-Neon synchronization for normal registration was verified manually during initial developer testing.
- The deleted-user regression tests simulate Clerk returning HTTP 404. Live Clerk deletion and webhook retry behavior have not been independently verified.
- The fix handles deleted users when synchronization is required. It does not check Clerk on every request when a local user record already exists.
- Independent QA, code review and integration verification remain pending.
- Backend error responses may require further hardening before production deployment.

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

There are no automated tests against a real database yet. When one is needed, point `DATABASE_URL` at a throwaway Neon branch.

## Rules

- Each feature router ships with at least one request-level test.
- AI endpoints are tested with the LLM call mocked; no network in unit tests.
- Safety rules from `PRD.md` (no medical diagnosis, plan changes need approval, trainer permission check) each get an explicit test.
- Phase 2 (mobile) adds its own suite in its own repo.
