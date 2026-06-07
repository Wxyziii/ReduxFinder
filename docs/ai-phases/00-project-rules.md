# Phase 00 — Project Rules for the AI Agent

Copy this prompt into the AI coding agent before starting any implementation.

```txt
You are working on a project called Redux Finder.

Redux Finder is a desktop research dashboard for finding and organizing GTA V RAGE:MP / alt:V / ReShade / Redux / timecycle / visualsettings.dat / tracer leads from public sources.

Important safety rules:
- Do not implement Discord self-bot logic.
- Do not use user tokens.
- Do not automate a normal Discord account.
- Do not automate joining Discord servers.
- Do not control the Discord client, mouse, or keyboard.
- Do not scrape private Discord content.
- Do not bypass verification, captchas, phone checks, age gates, or role gates.
- Do not build spam, DM, mass-join, or evasion behavior.

Allowed Discord functionality:
- Discord OAuth2 login with `identify` and `guilds` scopes.
- Fetching the current user's guild list after explicit OAuth consent.
- Checking whether a Discord invite is valid through official invite endpoints.
- Comparing invite guild IDs against the user's already-joined guild IDs.
- Using a normal Discord bot only in servers where the bot has been invited with permission.

Main technical goal:
Build the app in phases. Do not attempt to implement everything at once.

Main UI rule:
The current Redux Finder dashboard UI is the design reference. Do not redesign it unless explicitly asked. Convert it into maintainable React/Tauri components first, then add backend functionality.

Preferred stack:
- Tauri v2
- React
- TypeScript
- Vite
- Tailwind CSS or clean converted CSS
- Node.js + Fastify backend
- SQLite + Prisma
- Discord OAuth2
- Discord Invite API
- Public search API such as Bing Search API or SerpAPI
- Optional AI ranking through OpenAI, Gemini, Claude, or another provider

General code rules:
- Use TypeScript.
- Use clear folder structure.
- Keep UI components separated from backend logic.
- Use environment variables for secrets.
- Do not hardcode real tokens or API keys.
- Add README/setup notes when adding a new system.
- Keep each phase small and testable.
- After each phase, explain what changed and how to run/test it.
```
