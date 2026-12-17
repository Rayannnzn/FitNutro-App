# Decisions

Lightweight decision log. Add a row when something is settled; move pending items up when decided.

## Decided

| # | Date | Decision | Why |
|---|---|---|---|
| 1 | 2026-11-12 | **Build the web version first, mobile app second.** The source requirements doc called the platform mobile-first; that is reversed. | Web portal + admin portal exercise every shared API without camera/device work; mobile then only adds a client. |
| 2 | 2026-11-11 | Frontend never calls the AI service; all AI traffic goes browser → Express → FastAPI. | Keeps LLM keys server-side; one place for access control. |
| 3 | 2026-11-11 | Two backends: Express (business rules, DB) and FastAPI (AI). | Python ecosystem for models; Node for the web API. Matches the PRD stack. |
| 4 | 2026-11-11 | Postgres 16 in Docker for local dev; Supabase optional by swapping `DATABASE_URL`. | Zero-setup local DB; cloud choice deferred. **Superseded by #9 and #10.** |
| 5 | 2026-11-11 | Frontend: React 19 + Vite + Tailwind v4 + React Router 7, linted with oxlint. | Vite template defaults; fast toolchain. |
| 6 | 2026-11-11 | Backend TypeScript as NodeNext ESM (`.js` import extensions). | Native ESM, no bundler for the server. **Superseded by #13.** |
| 7 | 2026-11-13 | Frontend animation library is Framer Motion (`motion` package, `motion/react`). gsap was tried and removed. | Declarative React API, scroll-linked hooks, built-in reduced-motion handling; user preference. |
| 8 | 2026-11-13 | Deploy to Vercel as one project with Services (`vercel.json`): `frontend` at `/`, `backend` at `/api/*`, `ai-service` internal only, reached by the backend through a binding (`AI_SERVICE_URL`). Production DB deferred. | One domain, atomic deploys, AI service never public. Frontend uses same-origin `/api` so no CORS or API URL per environment. |
| 9 | 2026-12-11 | Data, auth and storage stack for the web version (AI service excluded): **Neon** Postgres, **Prisma 7** ORM, **Clerk** auth, **Vercel Blob** for food photos, **Zod** request validation. Replaces "Supabase optional" in #4. See table below. | Every piece has a free tier for development. Neon is plain Postgres, so local Docker Postgres keeps working. Clerk has an Expo SDK for Phase 2. Blob sits on the same platform as the deploy. Access control stays in Express (decision #2). |
| 10 | 2026-12-11 | **Docker is removed.** No `docker-compose.yml`, no Dockerfiles, no local Postgres. Development uses the Neon branch `dev`; `production` is the deploy branch. Replaces #4 and the "Docker locally" part of #9. | One database setup instead of two. A Neon branch is a free, disposable copy with the same Postgres version as production. Cost: development needs a network connection. The files are in git history if a course requirement needs Docker back. |
| 11 | 2026-12-11 | Schema rules: `users.id` is the Clerk id and other ids are `uuidv7()`; AI and trainer changes to a plan go through `plan_suggestions` or a `PROPOSED` plan; `meal_items` snapshots nutrition; catalog rows are deactivated, not deleted; a user's delete cascades. Blob store is **private**. Prisma driver adapter is `@prisma/adapter-pg`. | Each rule is a PRD requirement made structural (approval before plan changes, estimates that do not shift, trainer permission, privacy of photos). The plain Postgres adapter keeps the code free of anything Neon-specific. |
| 12 | 2026-12-11 | **One database for everything.** The Neon branch `dev` is used by local development and by the deployed site; the default branch `production` stays empty and unused. Replaces the dev/production split in #10. The backend accepts its own Vercel deployment URLs without configuration (`allowedOrigins()` in `web/backend/src/app.ts`). | University project: one database and one set of env values is simpler to run and to hand over. Cost: local work changes live data, and a `prisma migrate dev` reset would delete it. |
| 13 | 2026-12-11 | **Backend compiles to CommonJS**, not ES modules: `"type": "commonjs"` in `web/backend/package.json` and `moduleFormat = "cjs"` in the Prisma generator. Source still uses `import` syntax and `.js` extensions. Replaces #6. | The first Vercel deploy crashed on every API request with `SyntaxError: Cannot use import statement outside a module` at `/var/task/app.js`: Vercel places the compiled files at the function root without the `package.json` that marks them as ES modules. CommonJS needs no marker. Reproduced and verified locally by running `dist/` in a folder with no `package.json`. The deeper cause is #14. |
| 14 | 2026-12-11 | **The backend has no `build` script and emits no compiled output.** `npm run typecheck` (`tsc`, `noEmit`) replaces `npm run build`; `npm start`, `main` and `dist/` are gone. Locally `tsx` runs the source; on Vercel the platform compiles `src/index.ts`. | Vercel's backend builder (`@vercel/backends`, `build.ts`) switches to a different path when a `build` script runs and a `dist/`, `build/` or `output/` folder exists: it ships that folder's contents as the function, picks the entry by file name (`app.js` before `index.js`), and places `node_modules` under the repo-relative path, so nothing resolves. Seen in production as `Cannot use import statement outside a module`, then `Cannot find module '@clerk/express'`, both at `/var/task/app.js`. Without a build script it uses its own compile, which keeps one consistent layout. |
| 15 | 2026-12-18 | **Docker is back, for local development only.** `docker-compose.yml` plus one `Dockerfile.dev` per service; source is mounted for hot reload and each app reads its own `.env`. Still no local Postgres: containers use the shared Neon branch (#12), and migrations never run automatically. Replaces the Docker part of #10. | One command sets up a teammate's machine without Node, Python or uv. The files are named `Dockerfile.dev` so Vercel does not mistake them for deploy files (see #14). |

### Tech stack (decisions #9 to #11)

| Layer | Pick | Hosting (later) |
|---|---|---|
| Frontend | React 19 + Vite + Tailwind v4 + React Router 7 + Framer Motion | Vercel |
| Backend | Express 5 + TypeScript | Vercel |
| Database | Neon Postgres 18, branch `dev`: one database for local work and the deployed site (#12) | Neon (paid plan if needed) |
| ORM | Prisma 7 | Inside the backend on Vercel |
| Auth | Clerk | Clerk (production keys) |
| File storage | Vercel Blob, private store | Vercel Blob Pro, or Cloudflare R2 |
| Input validation | Zod | Inside the backend on Vercel |
| Deployment | Vercel (`vercel.json`) | Vercel Pro (required once commercial) |

Notes: Prisma CLI (migrations) uses Neon's direct URL `DATABASE_URL_UNPOOLED`; the app uses the pooled `DATABASE_URL`. Clerk users are copied into our `users` table by a Clerk webhook, and by the backend on a user's first request if the webhook has not arrived yet; roles and the trainer→user permission grant live in our own tables. Prisma packages are pinned to `@7` because the `prisma` package's `latest` tag points at an 8.0 prerelease.

## Pending (from `PRD.md`)

| Question | Options | Owner |
|---|---|---|
| Android-only first mobile release, or Android + iOS? | Decide after a small feasibility test | — |
| Mobile framework | Proposed React Native + Expo | — |
| Supported exercises and food categories; dataset licences | — | — |
| How GymIQ qualifies as an AI recommendation system | — | — |
| Chatbot source material, permissions, safe boundaries | — | — |
| UMT tooling (Docker/Kubernetes, Jenkins/Selenium or replacements); AI service hosting | — | — |
| MoSCoW priority of all 76 features | Web and AI basics first | — |
| LLM provider / SDK for `ai-service` | — | — |
| Admin & trainer portal confirmed in scope? | Marked tentative in PRD | — |
