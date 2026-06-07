# Phase 09 — AI Ranking

Goal: use an AI model to classify and rank search results/finding leads.

```txt
Add AI ranking for Redux Finder search results.

The AI should not browse the internet directly.
The backend should pass it clean extracted text from sources and invite metadata.

Input to AI:
- source title
- source snippet
- source URL
- extracted invite data
- tags detected by rules
- optional page text excerpt if safely fetched

Output from AI:
- confidence score from 0 to 100
- detected platform:
  - RAGE:MP
  - alt:V
  - FiveM
  - singleplayer
  - unknown
- detected content type:
  - Redux
  - ReShade
  - ENB
  - visualsettings.dat
  - timecycle
  - tracers
  - graphics pack
  - unrelated
- possible mod/redux name
- tags
- short reason why it matched
- manual-check-needed reason if uncertain

AI safety/quality rules:
- Do not let the AI make network requests.
- Do not pass secrets/API keys to the model.
- Do not pass private Discord content.
- Do not hallucinate direct download links.
- Clearly mark uncertain results.
- Keep reasons short and useful.

Backend:
- Create AI service abstraction:
  - backend/src/ai/aiProvider.ts
  - backend/src/ai/rankLead.ts
- Support env config:
  - AI_PROVIDER
  - AI_API_KEY
  - AI_MODEL
- Add route:
  - POST /api/ai/rank/:sourceId
  - POST /api/ai/rank-batch

Database:
- Store AI confidence.
- Store AI reason.
- Store detected tags.
- Store possible mod name.
- Store last ranked timestamp.

Frontend:
- Show AI confidence in tables.
- Show 'why it matched' in side panel.
- Add 'Re-rank' button.
- Add filters:
  - high confidence
  - RAGE:MP
  - alt:V
  - ReShade
  - Redux
  - tracers
  - manual check needed

Keep UI style unchanged.
```
