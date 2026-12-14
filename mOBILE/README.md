# FitNutro Mobile

FitNutro Mobile is the mobile application of FitNutro,
an AI-powered fitness and nutrition platform developed
as a Final Year Project (FYP).

The application aims to provide personalized workout
planning, exercise analysis, nutrition tracking,
progress monitoring and AI-powered assistance through
a unified mobile experience.

## Technology Stack

| Technology              | Purpose                           |
| ----------------------- | --------------------------------- |
| React Native 0.88.2     | Mobile application framework      |
| Expo SDK 58             | Mobile development and tooling    |
| React 19.3              | User interface development        |
| TypeScript              | Type-safe application development |
| Expo Router             | File-based navigation             |
| React Native StyleSheet | UI styling                        |
| Expo Image              | Image and SVG asset rendering     |
| Expo Font               | Custom font loading               |
| Barlow                  | Body typography                   |
| Barlow Condensed        | Heading typography                |
| ESLint                  | Code quality verification         |
| Git and GitHub          | Version control                   |

## Core Modules

| Module       | Description                                        |
| ------------ | -------------------------------------------------- |
| RepWise AI   | Exercise form analysis and repetition counting     |
| GymIQ        | Personalized workout planning                      |
| MacroLens    | AI-powered food recognition and nutrition tracking |
| Progress     | Fitness performance and progress monitoring        |
| AI Assistant | Intelligent fitness and nutrition assistance       |

The current implementation provides navigation to
these modules. Their complete functionality will
be implemented in subsequent sprints.

## Prerequisites

Before running the application, ensure you have:

- A supported Node.js LTS version
- npm
- Git
- Visual Studio Code or another suitable editor
- Expo Go on a compatible Android or iOS device

Android Studio is optional for initial development
using a physical mobile device.

## Installation and Setup

### 1. Install Dependencies

Run the following command from the project root:

```bash
npm ci
```

### 2. Start the Development Server

```bash
npx expo start
```

### 3. Run on a Physical Device

1. Install Expo Go on your mobile phone.
2. Connect your computer and phone to the same network.
3. Scan the QR code displayed in the terminal.
4. Open FitNutro Mobile.

For connection issues, try:

```bash
npx expo start --tunnel
```

### 4. Run on Android

With a compatible emulator or device configured:

```bash
npm run android
```

### 5. Run the Web Preview

```bash
npm run web
```

The web preview can also be used for preliminary
responsive layout testing.

## Project Architecture

```text
FitNutro-Mobile/
├── assets/
│   ├── figma/
│   └── images/
├── src/
│   ├── app/
│   │   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── macrolens.tsx
│   │   ├── profile.tsx
│   │   ├── repwise-ai.tsx
│   │   └── workout.tsx
│   ├── components/
│   │   ├── home/
│   │   ├── navigation/
│   │   ├── ui/
│   │   └── module-placeholder.tsx
│   └── theme/
├── app.json
├── eslint.config.js
├── package.json
├── package-lock.json
├── tsconfig.json
├── AGENTS.md
├── TESTING.md
├── README.md
└── .gitignore
```

## Figma Design System

The application follows the original FitNutro
mobile UI designs created in Figma.

Design reference:

https://www.figma.com/design/rva4Q0GqOkfx0APJtJ5ifO/FitNutro

### Color Palette

| Design Token      | Color   |
| ----------------- | ------- |
| Background        | #0B0B0C |
| Surface           | #15161A |
| Secondary Surface | #1B1C21 |
| Primary Accent    | #C8FF3D |
| Primary Text      | #F2F2EE |
| Secondary Text    | #D8D9D2 |
| Muted Text        | #86887F |

### Typography

- Barlow Condensed Bold for headings and metrics.
- Barlow Regular for body text.
- Barlow Medium for captions and navigation labels.

Original Figma SVG icons are stored locally in
the assets/figma directory.

## Sprint 1 — Foundation & Authentication

### SCRUM-82 — Mobile Home & Navigation

Developer: Muhammad Riyan

Story Points: 5

Status: Developer implementation and verification
completed. Independent QA and final acceptance pending.

#### Implemented Features

- Figma-based PID06 mobile home dashboard.
- Shared FitNutro design tokens.
- Original Figma SVG icons and typography.
- GymIQ workout summary card.
- Weekly fitness metrics.
- Nutrition summary and protein progress indicator.
- AI toolkit shortcuts.
- Functional bottom navigation.
- Profile and privacy navigation.
- Responsive mobile layouts.
- Safe-area-aware screen components.
- Reusable UI and navigation components.

#### Bottom Navigation

| Tab      | Purpose                  |
| -------- | ------------------------ |
| Home     | Mobile dashboard         |
| Train    | Training modules         |
| Food     | Nutrition and food diary |
| Progress | Fitness progress         |
| AI       | AI Assistant             |

#### Acceptance Criteria

| ID  | Acceptance Criterion                   | Developer Result                     |
| --- | -------------------------------------- | ------------------------------------ |
| AC1 | Mobile home is visible                 | Passed                               |
| AC2 | Navigation reaches core modules        | Passed                               |
| AC3 | Layout works on supported screen sizes | Passed in browser responsive testing |

Acceptance results are based on developer-reported
verification. Independent QA remains pending.

### SCRUM-83 — First-Time Mobile Setup

Developer: Muhammad Riyan

Story Points: 5

Status: Pending implementation.

Planned functionality:

- Welcome and application introduction.
- First-time onboarding.
- Fitness goal selection.
- Basic fitness preferences.
- Onboarding persistence.
- Dashboard integration.

Relevant Figma screens:

- PID01 — Welcome
- PID04 — Onboarding Goals
- PID05 — Onboarding Preferences

## Developer Verification

### TypeScript Checking

```bash
npx tsc --noEmit
```

### ESLint

```bash
npm run lint
```

### Expo Dependency Compatibility

```bash
npx expo install --check
```

### Android Production Bundle

```bash
npx expo export --platform android
```

Generated export files are stored in the dist
directory and excluded from version control.

The Android export is not an installable APK.

## SCRUM-82 Testing Results

| Verification                      | Result  |
| --------------------------------- | ------- |
| Application launch on Android     | Passed  |
| Mobile dashboard rendering        | Passed  |
| Core module navigation            | Passed  |
| Browser responsive layout testing | Passed  |
| TypeScript checking               | Passed  |
| ESLint                            | Passed  |
| Expo dependency compatibility     | Passed  |
| Android production bundling       | Passed  |
| Independent QA                    | Pending |

Android bundling successfully processed 1,354
modules and generated a 2.9 MB JavaScript bundle.

All nine original Figma SVG icons were included
in the successful Android export.

For detailed testing information, defect resolution
and acceptance criteria, refer to TESTING.md.

## Shared Backend Architecture

The mobile application is intended to integrate
with the existing FitNutro backend infrastructure.

| Technology          | Responsibility                     |
| ------------------- | ---------------------------------- |
| Node.js and Express | Backend APIs and business logic    |
| Clerk               | Authentication and user management |
| Neon PostgreSQL     | Shared cloud database              |
| Prisma              | Database ORM                       |
| Python and FastAPI  | AI services                        |
| Vercel Blob         | File and image storage             |

Existing FitNutro web repository:

https://github.com/Rayannnzn/FitNutro-App

The mobile application does not require a separate
backend or database.

Live backend integration has not yet been implemented
within the SCRUM-82 scope.

## Security

- Do not commit environment variables or credentials.
- Never expose database connection strings in the app.
- Never store backend secret keys in mobile source code.
- Keep generated files and dependencies out of Git.
- Future authenticated requests must use the approved
  shared backend authentication mechanism.

## Current Limitations

- Dashboard statistics are demonstration data.
- Core module destinations are navigation placeholders.
- Actual AI functionality is not yet integrated.
- Mobile authentication is not yet implemented.
- Live backend integration is pending.
- First-time onboarding is pending under SCRUM-83.
- Additional native device-size testing is recommended.
- Independent QA and final acceptance remain pending.

## Development Team

| Member              | Responsibility                  |
| ------------------- | ------------------------------- |
| Muhammad Riyan      | Frontend and mobile development |
| Abdul Rehman Bhatti | Backend development             |
| Shah Reban          | UI/UX design                    |
| Abdullah Khan       | Quality assurance               |

## Project Management

The project follows an Agile Scrum development
methodology using Jira for:

- Epic management
- User stories
- Sprint planning
- Task assignments
- Acceptance criteria
- Defect tracking
- Quality assurance

Jira project:

https://abdulrehmanbhatti3184.atlassian.net/browse/SCRUM

## Contributing

- Follow the agreed Git branching strategy.
- Keep changes focused on their assigned user story.
- Include Jira issue IDs in commit messages.
- Run developer verification before submitting changes.
- Document new features and testing results.
- Submit changes for code review and independent QA.
- Do not merge unapproved changes.

## Useful Resources

- Expo: https://docs.expo.dev/
- React Native: https://reactnative.dev/docs/getting-started
- Expo Router: https://docs.expo.dev/router/introduction/
- TypeScript: https://www.typescriptlang.org/docs/

## Project Status

FitNutro Mobile is currently under active development
as part of the FitNutro Final Year Project.

SCRUM-82: Developer implementation completed.
SCRUM-83: Pending implementation.

Independent QA, code review and subsequent sprint
development remain in progress.
