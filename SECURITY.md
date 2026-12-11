# Security

Scope: the web version (Phase 1). Mobile-specific permissions (camera, gallery, push) are Phase 2 but the same consent rules apply.

## In place today

- **Secrets stay server-side.** `LLM_API_KEY` is read only by `ai-service`. `CLERK_SECRET_KEY`, `BLOB_READ_WRITE_TOKEN` and the database URLs are read only by the backend. The browser gets only the Clerk publishable key. All `.env*` files are gitignored; commit only `.env.example`.
- **Layered network path.** Browser → backend only. Backend CORS allows only `allowedOrigins()`; AI service CORS allows only `http://localhost:4000`.
- **Authentication.** Clerk handles sign-up, login, passwords and sessions. Express runs `clerkMiddleware()` with `authorizedParties` set to `allowedOrigins()` (`CLIENT_URL` plus, on Vercel, the deployment's own URLs), so a session token issued to any other site is rejected. Signed-in routes use `requireUser`, which returns 401 when `getAuth(req).isAuthenticated` is false.
- **Webhook.** `POST /api/webhooks/clerk` verifies the signature with `CLERK_WEBHOOK_SIGNING_SECRET` against the raw body before it touches the database.
- **Uploads.** `POST /api/uploads/food` issues a short-lived token only to a signed-in user, only for a path inside `food/<their id>/`, only for JPEG, PNG or WebP, at most 10 MB. The Blob store is private: a photo's URL does not open without the server.
- **Account deletion.** A Clerk `user.deleted` event deletes the user's photos, then the user row; every table they own cascades.
- **Database.** TLS with full certificate verification on the app's connection. `CHECK` constraints reject out-of-range values even if a route forgets to.
- **HTTP hardening.** `helmet()` on the Express app.
- **Request logging.** morgan `dev` format (no bodies).

## Product rules (from `PRD.md`)

- Camera, gallery and push notifications require explicit user permission (feature 10, 71, 73). Consent is stored as a timestamp in `user_profiles`.
- Trainers may access only users who granted permission (feature 59–60). The grant is an `ACTIVE` row in `trainer_access`.
- The chatbot must not give medical diagnoses (features 61–64).
- Workout plan changes are suggestions; the user must approve them (feature 66). They are stored in `plan_suggestions` and applied only by the user's accept action.
- AI explanations must match the rule or model output that produced them (feature 67). `plan_suggestions.reasonData` records it at creation.

## Gaps to close before any real users

- One database serves local development and the deployed site (`DECISIONS.md` #12), so a local mistake or a migration reset changes live data. Accepted for a university project; split it before real users.
- No role or trainer-access guard yet. The `role` column and `trainer_access` table exist; the Express checks are written with the first admin or trainer route. Until then no route exposes another user's data.
- The Clerk webhook endpoint is not registered yet (it needs a public URL). Until it is, a user deleted or renamed in Clerk is not updated in our database.
- Backend → AI service is unauthenticated. CORS does not stop server-to-server callers. Add a shared secret header or keep `ai-service` off the public network.
- No input validation on request bodies. Plan: Zod in Express, Pydantic models in FastAPI.
- No rate limiting on auth or AI endpoints.
- Uploaded images are not scanned or re-encoded before they reach the AI service.
- No route serves private photos back yet. When it is written it must check the photo belongs to the caller (or to a user who granted the calling trainer access).
- Express prints stack traces in error responses unless `NODE_ENV=production`. Set it in every deployed environment.
- AI service CORS origin is hard-coded to localhost; make it env-driven before deploy.

## Reporting

Open an issue or contact the maintainers directly for anything sensitive. Do not file exploit details in public issues.
