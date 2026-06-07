# Phase 01 — Convert Existing UI to React/Tauri

Goal: convert the existing standalone HTML dashboard into a proper Tauri + React + TypeScript app while keeping the same visual design.

```txt
Create a Tauri v2 + React + TypeScript + Vite app from the existing Redux Finder dashboard UI.

Use the current HTML/CSS/JS dashboard as the visual reference. Do not redesign it. Preserve:
- dark minimalistic dashboard style
- left sidebar
- topbar
- dashboard stats
- intelligence feed table
- invite manager table
- settings page
- side details panel
- badges
- confidence bars
- filters
- connected/disconnected mock state

For now:
- Keep all data mocked locally.
- No real Discord login.
- No real API calls.
- No backend.
- No database.
- No Tauri commands.
- No filesystem access.

Create a maintainable React structure:

src/
├─ App.tsx
├─ main.tsx
├─ components/
│  ├─ Sidebar.tsx
│  ├─ Topbar.tsx
│  ├─ SidePanel.tsx
│  ├─ Badge.tsx
│  ├─ ConfidenceBar.tsx
│  ├─ StatCard.tsx
│  └─ DataTable.tsx
├─ pages/
│  ├─ Dashboard.tsx
│  ├─ IntelligenceGrid.tsx
│  ├─ InviteManager.tsx
│  └─ Settings.tsx
├─ data/
│  └─ mockData.ts
├─ types/
│  └─ index.ts
└─ styles/
   └─ global.css

Required interactivity:
- Sidebar navigation between pages
- Search/filter mock data
- Click table row to open details side panel
- Close side panel
- Fake Discord connected/disconnected toggle
- Notes textarea updates local React state
- Confidence bars animate when visible

Data types to create:
- InviteLead
- GridResult
- ActivityItem
- SourceStats
- TagStats

Do not implement real Discord or search behavior yet.

Deliverable:
A working Tauri/React UI preview that can be launched with `npm run dev` or the standard Tauri dev command. The app should look very close to the original HTML dashboard.
```
