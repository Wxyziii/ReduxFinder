# Phase 07 — Discord Invite Checker

Goal: check whether Discord invite links are valid before the user wastes time opening them.

```txt
Add a Discord invite checker service to Redux Finder.

Important safety rules:
- Do not join servers.
- Do not automate user accounts.
- Do not use user tokens.
- Do not scrape private Discord content.
- Do not bypass verification.

The invite checker should:
1. Accept an invite URL or invite code.
2. Normalize invite formats:
   - discord.gg/code
   - discord.com/invite/code
   - discordapp.com/invite/code
   - raw code
3. Call the official Discord invite endpoint.
4. Detect and save:
   - valid
   - invalid
   - expired
   - duplicate
   - already joined
   - manual-check-needed
   - unknown/error
5. Store:
   - invite code
   - invite URL
   - guild/server ID when available
   - guild/server name when available
   - approximate member count when available
   - source URL if known
   - last checked time
   - status
6. Deduplicate by guild ID first, not only invite code.
7. Compare returned invite guild ID against the OAuth2 guild list from Phase 06.
8. If guild ID is already in the user's guild list, mark as already joined.

Backend routes:
- POST /api/invites/check
  Body: { inviteUrlOrCode: string, sourceUrl?: string }
- POST /api/invites/check-batch
  Body: { invites: string[] }
- GET /api/invites
- GET /api/invites/:id

Frontend changes:
- Add manual invite checker input in Invite Manager.
- Show clear status badges.
- Show duplicate explanation in side panel.
- Add last checked timestamp.
- Add refresh/recheck button per invite.
- Add bulk recheck button.

Rate limit handling:
- Use safe request pacing.
- If Discord returns rate limit, stop and show a clear error.
- Do not attempt evasion.

Do not implement public web search yet.
Do not join servers automatically.
```
