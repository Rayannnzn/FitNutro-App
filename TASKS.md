# Tasks

Web first, mobile second. Feature numbers refer to `PRD.md`. Two-week sprints.

## Phase 1 — Web

### Foundation
- [x] Pick data/auth/storage stack (Neon + Prisma 7 + Clerk + Vercel Blob + Zod; `DECISIONS.md` #9)
- [x] Remove Docker; develop against the Neon `dev` branch (`DECISIONS.md` #10)
- [x] Install Prisma 7 in `web/backend`: `prisma/schema.prisma`, `prisma.config.ts` (`DATABASE_URL_UNPOOLED`), migrate scripts
- [x] Full schema, 32 tables for every PRD area, migrated on `dev` (`ARCHITECTURE.md`, Schema)
- [x] Neon project `FitNutro-App`; branch `dev` is the one database for local and deployed (`DECISIONS.md` #12)
- [x] Clerk: `ClerkProvider`, sign-in and sign-up pages, guarded route in frontend; `clerkMiddleware()` + `requireUser` in `web/backend/src/middleware/`
- [x] Clerk webhook route (signature-verified) to sync users into `users`
- [x] Vercel Blob upload-token route `POST /api/uploads/food`
- [x] Backend test runner (Vitest + supertest)
- [x] Clerk keys in `web/backend/.env`; sign-up → dashboard → `users` row verified
- [x] Private Vercel Blob store created; upload with an issued token verified
- [ ] First deploy: link the repo to Vercel, set env vars (list in `README.md`, Deploy), point the Clerk webhook endpoint at `/api/webhooks/clerk`
- [ ] Role guard (admin, trainer) and trainer-access guard, with the first route that needs them
- [ ] Zod validation for request bodies, with the first route that accepts one
- [ ] Seed data for the exercise, equipment and food catalogs
- [ ] Pick LLM SDK for `ai-service` and read `LLM_API_KEY` via pydantic-settings
- [ ] Shared-secret or network rule so only the backend can call `ai-service`
- [ ] Test runners for the frontend and the AI service (see `TESTING.md`)

### User Management & Personalization (1–10)
- [ ] Register, login, logout, forgot password via Clerk components (1–3)
- [ ] `/api/users/me` profile, experience, equipment, availability, preferences, privacy (4–10)
- [ ] Frontend: auth pages, profile/onboarding form

### GymIQ — Workout Planning (24–35)
- [ ] `/ai/workout-plan` generation from goals + questionnaire
- [ ] `/api/workouts` plan CRUD, weekly schedule, swap/difficulty/alternatives
- [ ] Frontend: goals, questionnaire, plan view/edit

### MacroLens — Food (36–46, web = photo upload)
- [ ] Food scan endpoint: confirm the uploaded file with `head()`, save a `food_scans` row, serve the private image back to its owner (the upload-token endpoint exists)
- [ ] `/ai/food` recognise, alternatives, quality check
- [ ] Nutrition database source; `/api/foods` search; `/api/meals` log CRUD
- [ ] Frontend: upload, confirm food + quantity, daily log

### RepWise — web parts only (11, 12, 22, 23)
- [ ] Exercise catalog + instructions; session save and summary API (camera features are Phase 2)

### Progress & Dashboard (47–54)
- [ ] Manual workout log, history, calendar, weekly report, goal and nutrition charts

### Admin & Trainer portal (55–60) — tentative
- [ ] Roles; exercise/food catalog CRUD; complaints; trainer accounts; trainer→user permission grant

### AI Chatbot (61–64)
- [ ] `/ai/chat` with app-only scope and no-medical-diagnosis guard; frontend chat panel

### Explainable AI (65–68)
- [ ] Planned-vs-completed comparison, adjustment suggestions with accept/reject, reason text, notifications

## Phase 2 — Mobile (not in this repo yet)

- [ ] Choose framework (proposed React Native + Expo) after feasibility test
- [ ] Camera/pose features 13–21
- [ ] Mobile-only features 69–76
- [ ] Reuse every Phase 1 `/api` endpoint unchanged
