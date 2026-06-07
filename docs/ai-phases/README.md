# Redux Finder AI Phase Prompts

This folder contains phase-by-phase Markdown prompts for building **Redux Finder** with an AI coding agent.

Use these files in order. The main rule is:

> Do not redesign the app while implementing features. The current dashboard UI is the visual reference. Convert it into a maintainable app first, then add real functionality step by step.

## Recommended order

1. `00-project-rules.md`
2. `01-ui-conversion.md`
3. `02-app-structure.md`
4. `03-database.md`
5. `04-backend-api.md`
6. `05-one-terminal-dev.md`
7. `06-discord-oauth.md`
8. `07-invite-checker.md`
9. `08-public-web-search.md`
10. `09-ai-ranking.md`
11. `10-screenshot-matching.md`
12. `11-polish-packaging-testing.md`

## Safe boundaries

Redux Finder is a research dashboard for organizing public GTA V RAGE:MP / alt:V / ReShade / Redux leads.

Do not build:

- Discord self-bot logic
- user-token automation
- automatic server joining
- Discord client/mouse automation
- scraping private Discord content
- verification/captcha bypassing
- spam, DM, or mass-join behavior

Allowed Discord functionality:

- OAuth2 login with `identify` and `guilds` scopes
- checking the user's current guild list after consent
- checking invite validity through official Discord endpoints
- using a real Discord bot only in servers where it is invited with permission
