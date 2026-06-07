# Master Prompt — Redux Finder Full Build Plan

Use this if you want to give the AI agent the complete project direction at once.

```txt
You are building Redux Finder, a desktop research dashboard for organizing public GTA V RAGE:MP / alt:V / ReShade / Redux / timecycle / visualsettings.dat / tracer leads.

Use the current dashboard UI as the visual reference. Do not redesign it. Convert the UI into a maintainable Tauri + React + TypeScript app first, then add backend functionality phase by phase.

Safe boundaries:
- No Discord self-bot.
- No user-token automation.
- No automatic server joining.
- No Discord client automation.
- No scraping private Discord content.
- No captcha/verification bypassing.
- No spam/mass-join/DM behavior.

Allowed:
- OAuth2 with identify/guilds scopes.
- Fetching current user's guild list after consent.
- Checking invite validity through official endpoints.
- Using a real bot only in servers where it has permission.

Build phases:
1. Convert existing HTML UI to React/Tauri.
2. Clean app structure.
3. Add SQLite + Prisma.
4. Add local Fastify backend API.
5. Make npm run dev launch frontend, backend, and Tauri.
6. Add Discord OAuth2 guild list.
7. Add official invite checker.
8. Add public web search.
9. Add AI ranking.
10. Add screenshot matching.
11. Polish, package, and test.

Do one phase at a time. After each phase:
- summarize what changed
- list files created/modified
- explain how to run/test
- mention what is intentionally not implemented yet
```
