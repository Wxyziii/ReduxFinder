# Phase 04 — Add Local Backend API

Goal: connect the UI to a local Fastify backend that reads from SQLite.

```txt
Create a Fastify + TypeScript backend for Redux Finder.

The backend should run locally and expose API routes for the React/Tauri frontend.

Use:
- Node.js
- TypeScript
- Fastify
- Prisma
- Zod for request validation if useful
- CORS configured for local Vite/Tauri development

Create routes:

GET /api/health
Returns backend status.

GET /api/dashboard/stats
Returns:
- total leads
- valid invites
- already joined
- duplicates removed
- high confidence matches
- recent activity if available

GET /api/invites
Supports query params:
- q
- status
- sourceType
- tag
Returns invite leads.

GET /api/invites/:id
Returns one invite lead with details.

PATCH /api/invites/:id/notes
Updates notes or finding notes.

GET /api/sources
Returns source/search results.

GET /api/findings
Returns findings.

POST /api/invites/check-mock
Mock route that simulates checking invites without calling Discord.

Frontend requirements:
- Replace frontend mock arrays with API calls to the local backend.
- Add loading and error states, but keep them minimal and visually consistent.
- Keep filters/search working.
- Keep side panel working.
- Notes should save through the backend.

Do not add real Discord OAuth yet.
Do not add real Discord invite checking yet.
Do not add real public web search yet.
Do not change the UI design.
```
