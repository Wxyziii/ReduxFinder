# Phase 05 — One-Terminal Dev Setup

Goal: make the entire development app launch from one terminal.

```txt
Configure Redux Finder so I can start the whole app with:

npm run dev

This command should start:
- Vite frontend
- Fastify backend
- Tauri desktop app

Use:
- concurrently
- tsx for running the TypeScript backend in watch mode

Recommended package scripts:

{
  "scripts": {
    "dev": "concurrently -k -n FRONTEND,BACKEND,TAURI -c auto \"npm run dev:frontend\" \"npm run dev:backend\" \"npm run dev:tauri\"",
    "dev:frontend": "vite",
    "dev:backend": "tsx watch backend/src/index.ts",
    "dev:tauri": "tauri dev",
    "build": "npm run build:frontend && tauri build",
    "build:frontend": "tsc && vite build",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "prisma db seed",
    "db:reset": "prisma migrate reset"
  }
}

Make sure:
- backend port is configurable through BACKEND_PORT
- frontend knows the backend URL through an env variable or a config file
- logs are readable
- if one process fails, the dev command exits cleanly
- README explains how to run everything

Do not implement new features in this phase.
Only improve scripts, startup, and developer experience.
```
