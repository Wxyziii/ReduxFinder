# AGENTS.md

When working on Redux Finder, follow the phase prompts in `docs/ai-phases/`.

Core rule: do not redesign the existing dashboard while implementing features. Convert the UI into maintainable components first, then add real functionality.

Safe boundaries:
- No Discord self-bot
- No user tokens
- No automatic Discord server joining
- No Discord client automation
- No scraping private Discord content
- No verification/captcha bypassing

Allowed:
- Discord OAuth2 with `identify` and `guilds`
- Official invite validity checking
- Real Discord bot usage only where the bot is invited with permission
