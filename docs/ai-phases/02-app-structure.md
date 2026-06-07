# Phase 02 — Create Real App Structure

Goal: prepare the project for real frontend, backend, database, Discord, search, and AI functionality.

```txt
Refactor the Redux Finder project into a clean full-stack desktop app structure.

Do not change the UI design. Keep the Phase 01 UI intact.

Create or align the project structure like this:

redux-finder/
├─ package.json
├─ src/
│  ├─ App.tsx
│  ├─ main.tsx
│  ├─ components/
│  ├─ pages/
│  ├─ data/
│  ├─ hooks/
│  ├─ services/
│  ├─ types/
│  ├─ utils/
│  └─ styles/
├─ backend/
│  └─ src/
│     ├─ index.ts
│     ├─ routes/
│     ├─ services/
│     ├─ discord/
│     ├─ search/
│     ├─ invite-checker/
│     ├─ ai/
│     ├─ db/
│     └─ utils/
├─ prisma/
│  └─ schema.prisma
├─ src-tauri/
├─ docs/
│  └─ ai-phases/
└─ .env.example

Add shared TypeScript types where useful, but keep frontend and backend imports clean.

Create these placeholder backend files:
- backend/src/index.ts
- backend/src/routes/health.ts
- backend/src/routes/invites.ts
- backend/src/routes/dashboard.ts
- backend/src/services/inviteService.ts
- backend/src/services/sourceService.ts
- backend/src/db/client.ts
- backend/src/utils/env.ts

Add `.env.example` with placeholders:
- BACKEND_PORT=8787
- DATABASE_URL=file:./dev.db
- DISCORD_CLIENT_ID=
- DISCORD_CLIENT_SECRET=
- DISCORD_REDIRECT_URI=http://localhost:8787/auth/discord/callback
- SEARCH_PROVIDER=
- SEARCH_API_KEY=
- AI_PROVIDER=
- AI_API_KEY=

Do not add real API calls yet.
Do not add real Discord OAuth yet.
Do not add database logic yet unless required for compilation.

Deliverable:
A clean repo structure that is ready for the next phases.
```
