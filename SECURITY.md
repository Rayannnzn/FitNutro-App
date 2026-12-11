# Security

Scope: the web version (Phase 1). Mobile-specific permissions (camera, gallery, push) are Phase 2 but the same consent rules apply.

## In place today

- **Secrets stay server-side.** `LLM_API_KEY` is read only by `ai-service`; the browser never gets it. All `.env*` files are gitignored; commit only `.env.example`.
- **Layered network path.** Browser → backend only. Backend CORS allows `CLIENT_URL`; AI service CORS allows only `http://localhost:4000`.
- **HTTP hardening.** `helmet()` on the Express app.
- **Request logging.** morgan `dev` format (no bodies).

## Product rules (from `PRD.md`)

- Camera, gallery and push notifications require explicit user permission (feature 10, 71, 73).
- Trainers may access only users who granted permission (feature 59–60).
- The chatbot must not give medical diagnoses (features 61–64).
- Workout plan changes are suggestions; the user must approve them (feature 66).
- AI explanations must match the rule or model output that produced them (feature 67).

## Gaps to close before any real users

- No authentication or sessions yet. Plan: Clerk handles sign-up, login, passwords and sessions; Express runs `clerkMiddleware()` and rejects requests where `getAuth(req).isAuthenticated` is false. Clerk keys stay in backend env; only the publishable key reaches the browser.
- Clerk webhook (user sync) must verify the signature with `CLERK_WEBHOOK_SIGNING_SECRET` before touching the DB.
- No authorization/roles (user, trainer, admin). Plan: role on our `users` table, checked in Express; trainer access checked against the `TrainerAccess` table on every trainer request.
- Backend → AI service is unauthenticated. CORS does not stop server-to-server callers. Add a shared secret header or keep `ai-service` off the public network.
- No input validation on request bodies. Plan: Zod in Express, Pydantic models in FastAPI.
- No rate limiting on auth or AI endpoints.
- Food photo uploads (Vercel Blob): backend issues upload tokens only to signed-in users, restricted to image content types and a max size; `BLOB_READ_WRITE_TOKEN` never reaches the browser. Scan/validate before images reach the AI service.
- Dev CORS origins are hard-coded to localhost; make them env-driven before deploy.

## Reporting

Open an issue or contact the maintainers directly for anything sensitive. Do not file exploit details in public issues.
