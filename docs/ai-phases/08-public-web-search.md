# Phase 08 — Public Web Search

Goal: find public leads from web/search providers, extract Discord invite links, and send them to the invite checker.

```txt
Add a public web search service to Redux Finder.

Use one configurable search provider first:
- Bing Web Search API
or
- SerpAPI
or
- Google Programmable Search

Do not scrape Discord.
Do not join servers.
Do not bypass verification.
Do not download random unknown files automatically.

Search service requirements:
1. User enters a query in Intelligence Grid.
2. Backend calls configured public search provider.
3. Backend stores source results:
   - URL
   - title
   - snippet
   - source type
   - found time
4. Extract Discord invite URLs/codes from:
   - result title
   - snippet
   - URL
   - fetched public webpage content only when allowed and safe
5. Send extracted invites to the invite checker.
6. Store checked invite results.
7. Display results in Intelligence Grid and Invite Manager.

Suggested query presets:
- RAGE:MP redux discord
- alt:V graphics pack discord
- GTA 5 visualsettings.dat RAGE:MP
- Vexiak redux GTA 5
- Majestic RP Warsaw redux
- GTA 5 tracers discord
- GTA 5 timecycle alt:V
- GTA 5 ReShade RAGE:MP blue sky
- GTA 5 smooth roads redux
- GTA 5 graphics pack discord.gg

Backend routes:
- POST /api/search
  Body: { query: string, tags?: string[] }
- GET /api/search/results
- GET /api/sources
- POST /api/sources/:id/recheck

Frontend changes:
- Intelligence Grid search box triggers backend search.
- Add loading state.
- Add provider/source badges.
- Add extracted invite status.
- Add manual-check-needed status when no invite is found.
- Add filters by source type, tag, confidence, and invite status.

Error handling:
- Missing API key should show a friendly setup message.
- Search provider errors should not crash the app.
- Rate limits should be shown clearly.

Keep the existing UI design.
```
