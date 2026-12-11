# Decisions

Lightweight decision log. Add a row when something is settled; move pending items up when decided.

## Decided

| # | Date | Decision | Why |
|---|---|---|---|
| 1 | 2026-11-12 | **Build the web version first, mobile app second.** The source requirements doc called the platform mobile-first; that is reversed. | Web portal + admin portal exercise every shared API without camera/device work; mobile then only adds a client. |
| 2 | 2026-11-11 | Frontend never calls the AI service; all AI traffic goes browser → Express → FastAPI. | Keeps LLM keys server-side; one place for access control. |
| 3 | 2026-11-11 | Two backends: Express (business rules, DB) and FastAPI (AI). | Python ecosystem for models; Node for the web API. Matches the PRD stack. |
| 4 | 2026-11-11 | Postgres 16 in Docker for local dev; Supabase optional by swapping `DATABASE_URL`. | Zero-setup local DB; cloud choice deferred. |
| 5 | 2026-11-11 | Frontend: React 19 + Vite + Tailwind v4 + React Router 7, linted with oxlint. | Vite template defaults; fast toolchain. |
| 6 | 2026-11-11 | Backend TypeScript as NodeNext ESM (`.js` import extensions). | Native ESM, no bundler for the server. |
| 7 | 2026-11-13 | Frontend animation library is Framer Motion (`motion` package, `motion/react`). gsap was tried and removed. | Declarative React API, scroll-linked hooks, built-in reduced-motion handling; user preference. |
| 8 | 2026-11-13 | Deploy to Vercel as one project with Services (`vercel.json`): `frontend` at `/`, `backend` at `/api/*`, `ai-service` internal only, reached by the backend through a binding (`AI_SERVICE_URL`). Production DB deferred. | One domain, atomic deploys, AI service never public. Frontend uses same-origin `/api` so no CORS or API URL per environment. |
| 9 | 2026-12-11 | Data, auth and storage stack for the web version (AI service excluded): **Neon** Postgres, **Prisma 7** ORM, **Clerk** auth, **Vercel Blob** for food photos, **Zod** request validation. Replaces "Supabase optional" in #4. See table below. | Every piece has a free tier for development. Neon is plain Postgres, so local Docker Postgres keeps working. Clerk has an Expo SDK for Phase 2. Blob sits on the same platform as the deploy. Access control stays in Express (decision #2). |

### Tech stack (decision #9)

| Layer | Pick | Hosting (later) |
|---|---|---|
| Frontend | React 19 + Vite + Tailwind v4 + React Router 7 + Framer Motion | Vercel |
| Backend | Express 5 + TypeScript | Vercel |
| Database (local) | Postgres 16 | — |
| Database (cloud) | Neon | Neon (paid plan if needed) |
| ORM | Prisma 7 | Inside the backend on Vercel |
| Auth | Clerk | Clerk (production keys) |
| File storage | Vercel Blob | Vercel Blob Pro, or Cloudflare R2 |
| Input validation | Zod | Inside the backend on Vercel |
| Deployment | Vercel (`vercel.json`) | Vercel Pro (required once commercial) |

Notes: Prisma CLI (migrations) uses Neon's direct URL `DATABASE_URL_UNPOOLED`; the app uses the pooled `DATABASE_URL`. Clerk users are copied into our `users` table by a Clerk webhook; roles and the trainer→user permission grant live in our own tables.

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
