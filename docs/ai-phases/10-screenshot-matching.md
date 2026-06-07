# Phase 10 — Screenshot Matching

Goal: allow the user to upload a GTA V screenshot and compare its visual style against saved findings.

```txt
Add a screenshot matching feature to Redux Finder.

This is optional/advanced. Keep the first version simple.

User flow:
1. User uploads a GTA V screenshot.
2. App stores it locally or in the app data directory.
3. Backend creates a visual description.
4. App compares the screenshot description against saved findings.
5. App ranks possible matches.

Detected visual features:
- blue sky
- bright sky
- dark sky
- smooth roads
- high contrast
- low contrast
- realistic lighting
- heavy bloom
- sharp image
- soft image
- saturated colors
- desaturated colors
- snow/no snow
- night/day
- clean UI/minimap style if visible

Do not:
- download random unknown files automatically
- run unknown executables
- fetch private Discord content
- claim exact matches without evidence

Implementation options:
- Simple MVP: AI vision model creates a description and tags.
- Later version: embeddings/CLIP/OpenCLIP for image similarity.

Backend routes:
- POST /api/screenshots/upload
- GET /api/screenshots
- POST /api/screenshots/:id/analyze
- GET /api/screenshots/:id/matches

Database:
Screenshot:
- id
- filePath
- originalName
- visualDescription
- tagsJson
- createdAt
- updatedAt

ScreenshotMatch:
- id
- screenshotId
- findingId optional
- inviteId optional
- score
- reason
- createdAt

Frontend:
- Add Screenshot Matching page or section.
- Upload box.
- Preview uploaded image.
- Show detected visual tags.
- Show ranked matching findings.
- Side panel can show why a match was suggested.

Keep the UI dark, minimalistic, and consistent with the existing dashboard.
```
