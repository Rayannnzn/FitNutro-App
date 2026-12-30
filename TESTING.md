# Testing

## Current state

The backend has unit tests and `e2e/` has browser tests. Run these commands from the repository root:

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

### Native Expo sign-in and coverage

`web/backend/test/native-dev-auth.test.ts` sends real signed session tokens through the real Clerk middleware (no Clerk mock, no network). It covers the development-only path that accepts native Expo tokens, which have no `azp` claim, on `/api/onboarding`.

```bash
cd web/backend && npx vitest run --coverage   # fails below 95%
```

### Browser tests (`e2e/`)

Playwright runs the real backend, web frontend and Expo app (as a web page at phone size). Clerk's hosted script is replaced by a stand-in and the database by an in-memory one, so the shared Neon database is never touched. Port 8081 must be free. The `api` tests imitate a native app's requests; nothing here runs on a device or emulator.

```bash
cd e2e && npm ci && npx playwright install chromium && npm test
```

To use the installed Chrome instead of downloading Chromium, set `E2E_CHANNEL=chrome`.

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

Historical local Vitest run after the registration synchronization fix (v5.1.2, started at 21:19:26 local time):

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


## Authentication and Session Security — SCRUM-15 / SCRUM-94

### Authentication architecture

- Clerk manages registration, credentials, password storage, authentication and session lifecycle.
- Express uses `clerkMiddleware()` with configured `authorizedParties` and `getAuth()` to obtain the authenticated identity.
- Prisma connects the backend to Neon PostgreSQL.
- The `requireUser` middleware rejects unauthenticated requests or missing user IDs, retrieves the authenticated user's record, and synchronizes it with Clerk when necessary.
- Protected routes derive the account identity from authenticated server-side context rather than trusting client-supplied user IDs.
- Protected responses handled by `requireUser` include `Cache-Control: no-store`.
- Missing authentication returns HTTP 401 with `{"error":"Not signed in"}`. Authentication-service or database failures handled by `requireUser` return HTTP 500 with `{"error":"Unable to authenticate user"}`, without exposing internal error details in the JSON response.

The implementation uses Clerk-managed authentication instead of custom registration/login/logout endpoints and local password hashing described in the original Jira tasks. This architectural difference requires review against SCRUM-91 and SCRUM-94. No custom password storage, additional dependencies, schema changes or migrations were introduced by the authentication security work.

### Authentication middleware improvements

Commit `f8b60db` on `dev/abdul-rehman` strengthened authentication middleware and security validation. The subsequent test-only refinement replaces a duplicate cross-account query test with a distinct scenario: an unauthenticated request with a user ID must still receive HTTP 401, must not be cached, and must not trigger a database lookup or user synchronization. The original account isolation test remains in place.

### Automated security tests

The following scenarios are covered by `web/backend/test/app.test.ts`. Clerk authentication, Prisma and relevant external storage operations are mocked; these are application-level tests, not tests of Clerk's cryptographic token validation.

| Scenario | Expected result | Status |
|---|---|---|
| Unauthorized API request | 401; no user database lookup | Passed |
| Authenticated account retrieval | 200; correct user | Passed |
| Manipulated user ID | Returns authenticated user's account | Passed |
| Authentication state lost | 401 | Passed |
| Authenticated state without user ID | 401; no user database lookup | Passed |
| Protected response caching | `Cache-Control: no-store` | Passed |
| Database failure | Generic 500 response; no internal error details | Passed |
| User ID without authentication | 401; `no-store`; no user lookup, Clerk lookup or upsert | Passed |

### Live developer security verification — 2026-12-15/16

Branch: `dev/abdul-rehman`. Tests were performed against the running local development backend and web frontend using the shared Clerk development instance. Results below are recorded developer observations, not independent QA or production verification.

| ID | Test scenario | Expected result | Observed result |
|---|---|---|---|
| ST-01 | Backend health (`GET /api/health`) | HTTP 200 | Passed — 200, `{"status":"ok"}` |
| ST-02 | Request without authentication | HTTP 401 | Passed — 401, `Not signed in` |
| ST-03 | Malformed bearer token | HTTP 401 | Passed — 401, `token-invalid` reported by Clerk |
| ST-04 | Valid Clerk session token | HTTP 200 | Passed — 200 |
| ST-05 | Same original token after 90 seconds | HTTP 401 | Passed — 401 |
| ST-06 | Protected response cache control | `no-store` | Passed — observed for valid, missing, malformed and expired token requests |
| ST-07 | Normal browser logout | Session cleared | Passed — session check returned `false` |
| ST-08 | Protected dashboard after logout | Redirect to sign-in | Passed — sign-in page displayed |
| ST-09 | Current Windows/Chrome device session revoked in Clerk Dashboard | Dashboard redirects to sign-in | Passed — developer confirmed redirect |
| ST-10 | Browser session state after revocation | `false` | Passed — developer confirmed `false` |
| ST-11 | Real authenticated account retrieval | Correct account returned | Passed — 200, correct account `true` |
| ST-12 | Two-account isolation on `/api/users/me` | Returns authenticated account only | Passed — Account B returned, Account A not exposed |

#### API examples

With the development backend running at `http://localhost:4000`:

```powershell
curl.exe -i http://localhost:4000/api/health
curl.exe -i http://localhost:4000/api/users/me
curl.exe -i -H "Authorization: Bearer invalid-test-token" http://localhost:4000/api/users/me
```

Expected responses are HTTP 200 for health, and HTTP 401 for both unauthorized requests. A valid Clerk session token sent as `Authorization: Bearer <session-token>` to `/api/users/me` returns HTTP 200 with the current user's record and profile. Do not commit or share actual session tokens, cookies, private keys, account IDs or account data.

#### Real account isolation test

Two separate registered development accounts were used. Account B submitted an authenticated request with Account A's ID as a query parameter:

```http
GET /api/users/me?userId=ACCOUNT_A_ID
```

Observed results:

```text
HTTP status: 200
Different accounts: true
Returns Account B: true
Exposes Account A: false
```

The endpoint correctly ignored the client-supplied user ID and returned the authenticated user's information. This verifies the tested query-parameter manipulation scenario for `/api/users/me`; it does not establish isolation for every API endpoint.

### Latest regression verification — 2026-12-16

Local Vitest v5.1.2 run started at 00:02:03 local time, after replacing the duplicate security test:

| Verification | Result |
|---|---|
| Application and authentication tests (`app.test.ts`) | 18/18 passed |
| Registration tests (`registration.test.ts`) | 8/8 passed |
| Complete backend test suite | 26/26 passed |
| Test files | 2/2 passed |
| Failed tests | 0 |
| Test duration | 4.35 s |
| Backend TypeScript | Passed |
| `git diff --check` before documentation update | Passed |
| Frontend lint before test-only changes | 0 warnings, 0 errors |
| Frontend production build before test-only changes | Passed |

The frontend build produced a non-blocking warning for a JavaScript chunk exceeding 500 kB after minification. The `Authentication service failure` messages during the backend suite were expected for deliberately simulated failure cases. Frontend lint and build were run during the baseline audit, not rerun after the test-only refinement.

### Limitations and pending review

- Automated tests mock Clerk and Prisma operations. Live token acceptance, malformed-token rejection and expiration were verified separately against the running development backend.
- Server-side device revocation was verified through protected dashboard redirection and cleared browser session state. Immediate rejection of previously issued JWTs after revocation was not separately tested. Previously issued short-lived tokens may remain usable until expiry.
- The two-account test covers `/api/users/me` only. It does not verify onboarding or every other protected endpoint. The onboarding integration and its tests are on `dev/riyan` and are outside this branch's 26-test total.
- The full live invalid-password, duplicate-registration and other negative credential scenario matrix remains for review/QA; malformed bearer token rejection is not equivalent to invalid-password testing.
- Live deleted-user webhook retry behavior and the existing-local-row deletion scenario remain unverified, as noted in the earlier registration section.
- A separate browser JavaScript TypeError was observed during logout verification; the session check and sign-in redirect still succeeded. Its source has not been investigated.
- Independent QA (SCRUM-92 and SCRUM-95), design review where applicable, architecture acceptance, pull request review/merge and production verification remain pending.

### Related Jira issues and Git references

| Issue | Scope |
|---|---|
| SCRUM-14 | User Registration |
| SCRUM-91 | Registration API |
| SCRUM-15 | Login and Logout |
| SCRUM-94 | Authentication API |

| Commit | Scope |
|---|---|
| `96e4826` | Registration developer testing and documentation |
| `0e6e46a` | Registration synchronization and deleted-user authentication regression fix |
| `f8b60db` | Authentication middleware and security validation |

Developer implementation and security verification are complete within the tested scope. These issues remain In Review until the outstanding requirements and independent testing are addressed. The latest test-only refinement and this documentation update are not assigned a commit ID until committed.
