# Phase 11 — Polish, Package, and Test

Goal: stabilize the app, improve UX, and prepare it for normal local use.

```txt
Polish, package, and test Redux Finder.

Do not add major new features in this phase.
Focus on reliability, setup, and user experience.

Testing:
- Add TypeScript checks.
- Add linting if not already configured.
- Add basic unit tests for:
  - invite code normalization
  - invite status mapping
  - duplicate detection
  - guild ID matching
  - search result parsing
- Add backend health test.
- Add basic frontend smoke test if practical.

UX polish:
- Empty states for all tables.
- Loading states.
- Friendly error messages.
- Offline/no API key messages.
- Clear settings setup cards.
- Clear status badges.
- Clear manual-check-needed explanations.
- Better side panel layout if needed.
- Keep the existing visual design.

Packaging:
- Configure Tauri build.
- Verify production build works.
- Make sure the backend strategy is documented:
  - either bundled sidecar
  - or backend moved into Tauri/Rust later
- Add `.env.example`.
- Add setup instructions.
- Add troubleshooting section.

Security:
- No real secrets committed.
- No tokens in logs.
- OAuth tokens handled carefully.
- No Discord self-bot code.
- No automatic server joining.
- No scraping private Discord data.

README should include:
- What Redux Finder does
- What it does not do
- Safe Discord boundaries
- Requirements
- Installation
- Database setup
- Running in dev mode
- Building the desktop app
- Environment variables
- Troubleshooting

Final deliverable:
A clean, working local desktop app that can be run, tested, and extended safely.
```
