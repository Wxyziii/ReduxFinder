# Redux Finder

Redux Finder is a local desktop research dashboard for organizing public GTA V RAGE:MP / alt:V / ReShade / Redux / timecycle / visualsettings.dat / tracer leads.

It helps collect public source leads, check public Discord invites through official endpoints, compare them with the user's authorized guild list, rank likely relevance, and keep local notes.

## Safe boundaries

- No Discord self-bot logic
- No user tokens
- No automatic server joining
- No Discord client automation
- No scraping private Discord content
- No captcha, verification, spam, DM, or evasion behavior

## Requirements

- Node.js 20+
- npm
- Rust toolchain for Tauri desktop builds
- Windows WebView2 runtime
- Optional: Discord OAuth app credentials
- Optional: SerpAPI key for public web search
- Optional: OpenAI API key for AI ranking

## Development

Install dependencies:

```bash
npm install
```

Copy environment defaults:

```bash
copy .env.example .env
```

Run the full local desktop dev stack:

```bash
npm run dev
```

This starts:

- Vite frontend
- Fastify backend
- Tauri desktop app

Useful individual commands:

```bash
npm run dev:frontend
npm run dev:backend
npm run dev:tauri
```

Run checks:

```bash
npm run lint
npm run test
npm run check
```

Build the desktop app:

```bash
npm run build
```

On Windows, successful builds create:

- `src-tauri/target/release/redux-finder.exe`
- `src-tauri/target/release/bundle/msi/Redux Finder_0.1.0_x64_en-US.msi`
- `src-tauri/target/release/bundle/nsis/Redux Finder_0.1.0_x64-setup.exe`

## Database setup

Create a local `.env` from `.env.example`, then initialize SQLite:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Reset and reseed local data:

```bash
npm run db:reset
```

Phase 03 adds SQLite + Prisma schema and seed data.

Phase 04 connects the UI to the local Fastify backend. It still does not make real Discord, search, or AI API calls.

Phase 05 makes `npm run dev` launch frontend, backend, and Tauri together with readable process logs.
Tauri waits for the frontend and backend health route before opening the desktop window.

## Environment variables

```bash
BACKEND_PORT=8787
VITE_BACKEND_URL=http://127.0.0.1:8787
DATABASE_URL=file:./dev.db
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
DISCORD_REDIRECT_URI=http://localhost:8787/auth/discord/callback
SEARCH_PROVIDER=serpapi
SEARCH_API_KEY=
AI_PROVIDER=mock
AI_API_KEY=
OPENROUTER_API_KEY=
AI_MODEL=gpt-5.2-mini
```

## Backend strategy

Phase 11 keeps the backend as a local Fastify process launched beside the Vite frontend and Tauri shell during development. The packaged Tauri app currently builds the desktop shell, but the production backend is not yet bundled as a Tauri sidecar.

Next packaging step: choose one strategy and finish it end-to-end:

- bundle the Node/Fastify backend as a Tauri sidecar, or
- move backend logic into Tauri/Rust commands later.

## Discord OAuth2

Phase 06 uses official Discord OAuth2 with only `identify` and `guilds` scopes.

Set these in `.env` before connecting:

```bash
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
DISCORD_REDIRECT_URI=http://localhost:8787/auth/discord/callback
```

The app stores the authorized user profile and guild list locally. It does not join servers, use user tokens, automate Discord, or scrape Discord content.

## Invite checker

Phase 07 adds manual invite checking through Discord's official `GET /invites/{code}` endpoint with `with_counts=true`.

Supported inputs:

- `discord.gg/code`
- `discord.com/invite/code`
- `discordapp.com/invite/code`
- raw invite code

The checker stores status and public invite metadata locally, deduplicates by guild ID when available, and marks invites as already joined when they match the OAuth guild list. It does not join servers or bypass rate limits.

## Public web search

Phase 08 adds public search through SerpAPI.

Public search means the backend asks a normal public search provider for web results, stores the returned title, URL, and snippet, then extracts Discord invite links that are visible in those public result fields. Searches are expanded into focused invite queries, including Russian GTA/modding terms such as `дискорд`, `графика`, `моды`, `редукс`, `решейд`, and `таймцикл`. Noisy media/social hosts like TikTok, Instagram, Facebook, and Twitch are excluded from focused Google results.

YouTube is handled separately through SerpAPI's YouTube search and YouTube video metadata engines. Redux Finder checks public video descriptions and description links for visible Discord invites, which is useful for searches such as `majestic rp fragmovie` or `majestic rp`.

It does not open private Discord pages, scrape Discord channels, download unknown files, or join servers.

Set these in `.env`:

```bash
SEARCH_PROVIDER=serpapi
SEARCH_API_KEY=
```

Search stores public result URL, title, snippet, and found time. It extracts Discord invite links from returned result title, snippet, and URL, then passes them to the invite checker. It does not scrape Discord, join servers, bypass verification, or download files.

## AI ranking

Phase 09 ranks stored public source results. Default provider is local rule-based `mock`.

Optional OpenAI provider:

```bash
AI_PROVIDER=openai
AI_API_KEY=
AI_MODEL=gpt-5.2-mini
```

Optional OpenRouter provider:

```bash
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=
AI_MODEL=openai/gpt-5.2
```

OpenRouter is used only for ranking stored public metadata. Redux Finder does not enable OpenRouter web-search plugins or model tools.

The backend sends only clean source metadata and invite metadata to the model. It does not give the model web tools, secrets, private Discord content, or direct browsing ability.

## Screenshot matching

Phase 10 adds local screenshot upload and visual-tag matching against saved findings.

Uploaded images are stored under `uploads/screenshots/`, which is ignored by git. The first version uses simple local visual cues and ranked overlap, so match results are suggestions only and are not claimed as exact evidence.

## Troubleshooting

- `Backend error` in the UI: run `npm run dev:backend` and check `BACKEND_PORT`.
- Search says API key missing: set `SEARCH_API_KEY` or keep search as manual/local review.
- AI ranking should stay local by default: use `AI_PROVIDER=mock` unless you intentionally configure `openai`.
- Discord connect fails: verify `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and redirect URI exactly match the Discord developer portal.
- Prisma errors: run `npm run prisma:generate`, then `npm run prisma:migrate`.
- Tauri build fails: confirm Rust, Tauri CLI dependencies, and WebView2 are installed.
- Screenshot previews fail: confirm uploaded files still exist under `uploads/screenshots/`.
