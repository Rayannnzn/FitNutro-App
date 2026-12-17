<p align="center">
  <a href="https://fitnutro-app.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/logo-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="./docs/assets/logo-light.svg">
      <img width="260" src="./docs/assets/logo-light.svg" alt="FitNutro">
    </picture>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-c8ff3d?logo=react&logoColor=c8ff3d&labelColor=15161a" alt="React 19">
  <img src="https://img.shields.io/badge/Expo-SDK_58-c8ff3d?logo=expo&logoColor=c8ff3d&labelColor=15161a" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/Express-5-c8ff3d?logo=express&logoColor=c8ff3d&labelColor=15161a" alt="Express 5">
  <img src="https://img.shields.io/badge/FastAPI-Python_3.12-c8ff3d?logo=fastapi&logoColor=c8ff3d&labelColor=15161a" alt="FastAPI on Python 3.12">
  <img src="https://img.shields.io/badge/PostgreSQL-18-c8ff3d?logo=postgresql&logoColor=c8ff3d&labelColor=15161a" alt="PostgreSQL 18">
  <img src="https://img.shields.io/github/last-commit/Rayannnzn/FitNutro-App/development?label=last%20commit&color=c8ff3d&labelColor=15161a" alt="Last commit on development">
</p>

# FitNutro

**FitNutro is an AI-powered fitness training, workout planning and nutrition platform for web and mobile.**

It brings exercise feedback, personal workout plans and food tracking into one account, and explains the reason behind every suggestion it makes.

<p align="center">
  <a href="https://fitnutro-app.vercel.app">website</a> •
  <a href="#get-started">get started</a> •
  <a href="./PRD.md">requirements</a> •
  <a href="./ARCHITECTURE.md">architecture</a> •
  <a href="./DECISIONS.md">decisions</a> •
  <a href="./SECURITY.md">security</a> •
  <a href="./TASKS.md">roadmap</a>
</p>

![FitNutro app design: the home dashboard, a live squat analysis with body tracking, and a recognized meal with estimated calories](./docs/assets/hero.png)

<p align="center"><sub>App design from our Figma file. See <a href="#project-status">project status</a> for what is built so far.</sub></p>

## Why FitNutro?

Most people who start training run into the same three problems:

- **No feedback.** Beginners can't tell whether they are doing an exercise correctly.
- **No plan that fits.** It is hard to choose workouts that match your goal, experience and equipment.
- **Too much typing.** Logging every meal by hand takes time, so people stop.

FitNutro answers each one with a focused AI module, on top of one shared account, database and history.

## Features

| Module | What it does |
|---|---|
| 🎯 **RepWise AI** | Uses the phone camera to detect body position, count reps and sets, and give simple form feedback |
| 🏋️ **GymIQ** | Builds a weekly workout plan from your goals, experience, equipment and available days |
| 🥗 **MacroLens** | Recognizes food from a photo, lets you confirm the item and portion, then estimates calories and macros |
| 📈 **Progress** | Workout history, calendar, weekly reports, and nutrition and goal charts |
| 💬 **AI Chatbot** | Answers questions about the app, your workouts and your nutrition numbers |
| 💡 **Explainable AI** | Shows why a change was suggested and lets you accept or reject it |
| 🛠️ **Admin & Trainer portal** | Manages exercises, foods, feedback and trainer accounts (scope is tentative) |

These are the product's 76 planned features, grouped by module. The next section shows what is built so far.

[📋 See all 76 features →](./PRD.md)

## Project status

FitNutro is a Final Year Project in active development. The foundation is working; the AI modules come next.

| Area | Status | Available today |
|---|---|---|
| Accounts | ✅ Working | Sign-up, sign-in and sign-out on web and mobile, synced to the database |
| Onboarding | ✅ Working on mobile | Choose a fitness goal and experience level, saved to your account |
| Database | ✅ Working | 32 tables covering every product area |
| Mobile navigation | ✅ Working | Home and module tabs. The home screen shows sample data |
| Food photo upload | 🚧 In progress | The backend issues secure upload tokens. There is no upload screen yet |
| Web dashboard | 🚧 In progress | A signed-in placeholder page |
| RepWise AI, GymIQ, MacroLens | 📅 Planned | Placeholder screens on mobile |
| Chatbot, progress, explainable AI | 📅 Planned | Database tables only |
| Admin & Trainer portal | 📅 Planned | Database tables only |

[🗺️ See the roadmap →](./TASKS.md)

## Get started

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) and the project's `.env` values.

**1. Clone the repository**

```bash
git clone https://github.com/Rayannnzn/FitNutro-App.git
cd FitNutro-App
git switch development
```

**2. Create the `.env` files**

```bash
cp web/backend/.env.example web/backend/.env
cp web/frontend/.env.example web/frontend/.env
cp ai-service/.env.example ai-service/.env
cp mOBILE/.env.example mOBILE/.env
```

Then fill in the values. Teammates: ask a maintainer for them, and never commit a `.env` file.

| Value | Where it comes from | Goes in |
|---|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon project `FitNutro-App`, branch `dev`: the pooled and the direct connection string | `web/backend/.env` |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk app `FitNutro-App`, API keys | `web/backend/.env` |
| `VITE_CLERK_PUBLISHABLE_KEY` | The same publishable key | `web/frontend/.env` |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | The same publishable key | `mOBILE/.env` |
| `BLOB_READ_WRITE_TOKEN` | A Vercel Blob store created with **private** access | `web/backend/.env` |

**3. Start everything**

```bash
docker compose up --build -V
```

| Service | URL |
|---|---|
| Web app | http://localhost:3000 |
| Mobile app (browser preview) | http://localhost:8081 |
| Backend | http://localhost:4000/api/health |
| AI service | http://localhost:8000/health (API docs at [`/docs`](http://localhost:8000/docs)) |

All four services reload when you edit their code. Run the same command after every `git pull`, so changed dependencies are installed.

> [!WARNING]
> There is no local database. Everyone, including the deployed site, shares one live Neon database, so local changes affect real data.

<details>
<summary><b>Docker tips: logs, restarts and stopping</b></summary>

<br>

| Task | Command |
|---|---|
| Follow the logs | `docker compose logs -f` |
| Apply a changed `.env` | `docker compose restart <service>` |
| Run the backend tests | `docker compose exec backend npm test` |
| Stop everything | `docker compose down` |

The service names are `frontend`, `backend`, `ai-service` and `mobile`. On Windows, if the mobile app doesn't reload, keep the repository inside WSL.

</details>

<details>
<summary><b>Open the mobile app on a real phone</b></summary>

<br>

1. Connect the phone and the computer to the same Wi-Fi, and install Expo Go on the phone.
2. Create `mOBILE/.env.local` (Expo rejects the first setting in `.env`):

   ```bash
   REACT_NATIVE_PACKAGER_HOSTNAME=<your computer's LAN IP>
   EXPO_PUBLIC_API_URL=http://<your computer's LAN IP>:4000
   ```

3. Run `docker compose restart mobile`, then open `exp://<your computer's LAN IP>:8081` in Expo Go.

</details>

<details>
<summary><b>Run without Docker</b></summary>

<br>

Requires Node 22.12+ and [uv](https://docs.astral.sh/uv/) (uv fetches Python 3.12 for the AI service).

```bash
npm install    # installs frontend, backend, and ai-service (.venv) deps
npm run dev    # starts all three web services
```

Or run each service separately:

| Service | Directory | Command |
|---|---|---|
| Frontend | `web/frontend` | `npm run dev` |
| Backend | `web/backend` | `npm run dev` |
| AI service | `ai-service` | `uvicorn app.main:app --reload --port 8000` |
| Mobile | `mOBILE` | `npm ci`, then `npx expo start` (needs Node 22.13+) |

</details>

## Showcase

**A plan that explains itself:** GymIQ builds your week, shows the reason behind each suggestion, and tracks your progress.

![FitNutro app design: a weekly workout plan, an explained plan change with accept and decline buttons, and progress charts](./docs/assets/showcase.png)

<p align="center"><sub>App design with sample data. These screens are planned.</sub></p>

## Architecture

The web and mobile apps talk only to the backend. Only the backend talks to the AI service, so AI keys never reach a browser or phone.

```mermaid
flowchart LR
    web["Web app<br/>React + Vite"] -->|REST| api
    mobile["Mobile app<br/>React Native + Expo"] -->|REST| api
    web & mobile -.->|sign-in| clerk["Clerk<br/>authentication"]
    api["Backend<br/>Express + TypeScript"] -->|Prisma| db[("Neon<br/>PostgreSQL")]
    api -->|upload tokens| blob["Vercel Blob<br/>private photos"]
    api -->|internal HTTP| ai["AI service<br/>FastAPI"]

    classDef own fill:#c8ff3d,stroke:#0b0b0c,color:#0b0b0c
    classDef ext fill:#1b1c21,stroke:#86887f,color:#f2f2ee
    class web,mobile,api,ai own
    class clerk,db,blob ext
```

| Layer | Technology |
|---|---|
| Web | React 19, Vite, Tailwind CSS 4, React Router 7, Motion |
| Mobile | React Native, Expo SDK 58, Expo Router |
| Backend | Express 5, TypeScript, Prisma 7 |
| AI service | Python 3.12, FastAPI |
| Data | PostgreSQL 18 on Neon, Vercel Blob |
| Authentication | Clerk |
| Hosting | Vercel |

```text
FitNutro-App/
├── web/
│   ├── frontend/        Web app
│   └── backend/         REST API, database schema and tests
├── ai-service/          AI features
├── mOBILE/              Mobile app
├── docs/                QA reports, security review and images
└── docker-compose.yml   Local development
```

[🏗️ Read the full architecture →](./ARCHITECTURE.md)

## Safe by design

FitNutro gives health-related suggestions, so these rules apply to every feature:

- **You stay in control.** A change to your workout plan is a suggestion until you accept it.
- **Estimates are labelled as estimates.** Nutrition values from a photo are never shown as exact.
- **No medical diagnosis.** The chatbot explains the app and fitness terms, nothing clinical.
- **Trainers need your permission.** They only see users who granted them access.
- **Photos stay private.** Food photos go to a private store, in a folder only for your account.

[🔒 Read the security notes →](./SECURITY.md)

## Development

| Task | Directory | Command |
|---|---|---|
| Backend tests | `web/backend` | `npm test` |
| Backend type check | `web/backend` | `npm run typecheck` |
| Frontend lint | `web/frontend` | `npm run lint` |
| Frontend build | `web/frontend` | `npm run build` |
| Mobile lint | `mOBILE` | `npm run lint` |

Work on your own `dev/<name>` branch and open a pull request into `development`. Finished work is then merged into `main`.

<details>
<summary><b>API endpoints</b></summary>

<br>

| Endpoint | Purpose | Sign-in required |
|---|---|---|
| `GET /api/health` | Checks that the backend is running | No |
| `GET /api/users/me` | Returns the signed-in user and profile | Yes |
| `GET /api/onboarding` | Returns the saved goal and experience level | Yes |
| `PUT /api/onboarding` | Saves the goal and experience level | Yes |
| `POST /api/uploads/food` | Issues a short-lived token for a food photo upload | Yes |
| `POST /api/webhooks/clerk` | Receives account changes from Clerk | Signature checked |

</details>

### Database

There is one database for everything: the Neon branch `dev`. Local development and the deployed site both use it, so local work needs a network connection and changes the live data. The schema is [`web/backend/prisma/schema.prisma`](./web/backend/prisma/schema.prisma).

Migrations never run on their own. To create and apply one:

```bash
docker compose exec backend npm run db:migrate -- --name <what-changed>
```

Without Docker, run `npm run db:migrate -- --name <what-changed>` inside `web/backend`.

> [!CAUTION]
> If `db:migrate` ever offers to **reset** the database, answer no. A reset deletes everyone's data.

### Deploy (Vercel)

[`vercel.json`](./vercel.json) deploys the frontend, backend and AI service as one project.

<details>
<summary><b>Environment variables and first deploy</b></summary>

<br>

Set these in the Vercel project's environment variables, with the same values as your local `.env` files:

| Variable | Used by |
|---|---|
| `DATABASE_URL` | backend |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET` | backend |
| `BLOB_READ_WRITE_TOKEN` | backend (already present if the Blob store is connected to the project) |
| `VITE_CLERK_PUBLISHABLE_KEY` | frontend, at build time |
| `LLM_API_KEY` | ai-service |

Do **not** set `PORT` or `AI_SERVICE_URL` there (Vercel provides both). Set `CLIENT_URL` only for a custom domain; the backend already accepts the deployment's own URLs. After the first deploy, point the Clerk webhook endpoint at `https://<your-domain>/api/webhooks/clerk`.

Full stack and hosting: [`DECISIONS.md`](./DECISIONS.md) #9, #10, #12 and #15.

</details>

## Documentation

| Document | What's inside |
|---|---|
| [Product requirements](./PRD.md) | All 76 features, delivery phases and product rules |
| [Architecture](./ARCHITECTURE.md) | Services, data model and how they connect |
| [Decisions](./DECISIONS.md) | What was chosen and why |
| [Security](./SECURITY.md) | Protections in place and known gaps |
| [Testing](./TESTING.md) | Test setup and manual checks |
| [Sprint 1 QA](./docs/qa/sprint-1/SUMMARY.md) | Independent test results and defects |
| [Mobile app](./mOBILE/README.md) | Mobile setup, screens and design system |
| [Figma design](https://www.figma.com/design/rva4Q0GqOkfx0APJtJ5ifO/FitNutro) | The product's UI design (may need access) |

## Team

FitNutro is a Project built by:

- [Rayan](https://github.com/Rayannnzn)
- [Abdul Rehman](https://github.com/abdulrehman-3184)
- [Abdullah Khan](https://github.com/abdullahkhanlhrpk)
- [Syed Shah Reban](https://github.com/ShahReban)

<p align="right">
⬆️ <a href="#fitnutro">Back to top</a>
</p>
