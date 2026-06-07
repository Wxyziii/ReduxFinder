import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { registerDashboardRoutes } from "./routes/dashboard";
import { registerHealthRoutes } from "./routes/health";
import { registerInviteRoutes } from "./routes/invites";
import { registerAuthRoutes } from "./routes/auth";
import { registerAiRoutes } from "./routes/ai";
import { registerScreenshotRoutes } from "./routes/screenshots";
import { prisma } from "./db/client";

export async function buildServer() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: ["http://127.0.0.1:5173", "http://localhost:5173", "tauri://localhost"]
  });
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });

  await registerHealthRoutes(app);
  await registerAuthRoutes(app);
  await registerAiRoutes(app);
  await registerScreenshotRoutes(app);
  await registerDashboardRoutes(app);
  await registerInviteRoutes(app);

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}
