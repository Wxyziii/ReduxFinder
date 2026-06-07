# Phase 06 — Discord OAuth2 Guild List

Goal: let the user connect Discord safely and fetch the user's current server list using OAuth2 consent.

```txt
Add Discord OAuth2 login to Redux Finder.

Important safety rules:
- Do not use user tokens.
- Do not automate a Discord account.
- Do not self-bot.
- Do not join servers.
- Do not control the Discord client.
- Do not scrape Discord.

Use official Discord OAuth2 with scopes:
- identify
- guilds

Backend flow:
1. GET /auth/discord/login
   - redirects to Discord OAuth consent screen

2. GET /auth/discord/callback
   - exchanges code for access token
   - fetches the current user
   - fetches the user's guild list
   - stores only needed safe data locally:
     - user id
     - username/global name if available
     - guild id
     - guild name
     - permissions if returned
   - stores OAuth tokens securely for local development, or use an in-memory/session approach for MVP

3. GET /api/auth/me
   - returns connected/not connected status

4. GET /api/discord/guilds
   - returns user's authorized guild list from local storage/database

5. POST /api/auth/logout
   - clears local OAuth session/token data

Database changes:
- Add UserAccount or AuthSession model if needed.
- Add UserGuild model:
  - id
  - guildId unique
  - name
  - icon optional
  - owner boolean optional
  - permissions optional
  - fetchedAt

Frontend changes:
- Settings page Discord OAuth card becomes real.
- Connect button opens OAuth login.
- Disconnect button clears session.
- Dashboard/topbar status reflects real connected state.
- Invite rows can be marked as already joined if their guildId matches a stored UserGuild.

Do not add real invite checking yet unless needed for matching.
Do not join servers.
Do not scrape Discord.
```
