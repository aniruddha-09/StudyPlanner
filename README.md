# StudyPlanner

StudyPlanner is a full-stack daily study system for DSA interview prep and any other subject. It keeps problems, topics, revisions, focus sessions, and weekly analytics in one place so a study day has a clear plan instead of a scattered notes pile.

## Architecture

- **Next.js App Router** with TypeScript and Tailwind CSS for the UI
- **Auth.js credentials** with bcrypt password hashing and JWT sessions
- **Prisma + PostgreSQL** for users, tracks, problems, topics, revisions, and sessions
- **Recharts** for weekly hours, difficulty mix, and KPI sparklines
- **Local Study Coach** that answers from the signed-in user's Postgres records only

`DATABASE_URL` is preferred. If it is unset, the app falls back to `POSTGRES_PRISMA_URL`, which is the usual Vercel + Supabase pairing. The `vercel-build` script generates the Prisma client, applies migrations, runs an idempotent versioned demo seed, then builds Next.js.

## Features

- Personal accounts plus an isolated demo account (`demo@studyplanner.app` / `Demo@1234`) seeded with about eight weeks of DSA, System Design, SDET, DBMS, and OS history
- Three-step onboarding for goals, starter tracks, and optional focus areas
- DSA board with platform, difficulty, pattern, status, confidence, complexity, and notes
- Custom subject tracks with topics, resources, priority, and hours
- Spaced-repetition queue: confidence 1→1 day, 2→3, 3→7, 4→14, 5→30
- Pomodoro, mock interview, and manual session logging
- Dashboard with streak, heatmap, track balance, pattern mastery, and a daily briefing
- Command palette (`Cmd+K`), Study Coach, and plain-English quick log
- Settings for profile, goals, theme, CSV/JSON export, CSV import, wizard re-run, and account reset

## Screenshots

![Login](docs/screenshots/login.png)
![Dashboard dark](docs/screenshots/dashboard-dark.png)
![Dashboard light](docs/screenshots/dashboard-light.png)
![DSA](docs/screenshots/dsa.png)
![Tracks](docs/screenshots/tracks.png)
![Revisions](docs/screenshots/revisions.png)
![Timer](docs/screenshots/timer.png)
![Coach](docs/screenshots/coach.png)
![Onboarding](docs/screenshots/onboarding.png)
![Settings](docs/screenshots/settings.png)
![Mobile](docs/screenshots/mobile.png)

## Local setup

1. Start PostgreSQL and create a database.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and `AUTH_SECRET`.
3. Install dependencies: `npm install`
4. Apply schema and seed the demo user: `npx prisma migrate deploy && npx tsx prisma/seed.ts`
5. Run the app: `npm run dev`

Open [http://localhost:3000/login](http://localhost:3000/login) and use **Try Demo Account**, or create a personal account and complete onboarding.

## Tests

- Unit and API tests: `npm test`
- End-to-end tests: `npx playwright install chromium && npm run test:e2e`

GitHub Actions runs lint, typecheck, unit/API tests, production build, and Playwright against a Postgres service container.
