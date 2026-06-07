# Phase 03 — Add SQLite + Prisma

Goal: replace hardcoded mock data with seeded SQLite data while keeping the UI the same.

```txt
Add SQLite + Prisma to Redux Finder.

Use SQLite for local development and a local desktop-friendly database.

Install and configure:
- prisma
- @prisma/client
- SQLite database

Create `prisma/schema.prisma` with models for:

Server:
- id
- guildId unique optional
- name
- alreadyJoined boolean
- memberCount optional
- firstSeenAt
- lastCheckedAt optional
- createdAt
- updatedAt

Invite:
- id
- inviteCode unique
- inviteUrl
- guildId optional
- guildName optional
- status enum/string: valid, expired, invalid, duplicate, joined, manual, unknown
- sourceUrl optional
- sourceType optional
- confidence int
- memberCount optional
- lastCheckedAt optional
- createdAt
- updatedAt

Source:
- id
- url unique
- title
- sourceType
- snippet optional
- foundAt
- createdAt
- updatedAt

Finding:
- id
- serverId optional
- inviteId optional
- possibleModName optional
- confidence int
- reason optional
- notes optional
- tagsJson string
- createdAt
- updatedAt

Create seed data that matches the existing mock dashboard:
- at least 10 invite leads
- at least 8 source/search results
- at least 5 findings
- at least 4 activity items, if you create an activity table

Add scripts:
- prisma:generate
- prisma:migrate
- prisma:seed
- db:reset

Update README or docs with:
- how to initialize the database
- how to reset seed data

Do not add real Discord API calls yet.
Do not add real web search yet.
Keep the UI visually identical.
```
