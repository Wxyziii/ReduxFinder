import type { FastifyInstance } from "fastify";
import { analyzeScreenshot, getScreenshotFile, getScreenshotMatches, listScreenshots, matchScreenshot, saveScreenshot } from "../services/screenshotService";

export async function registerScreenshotRoutes(app: FastifyInstance) {
  app.post("/api/screenshots/upload", async (request, reply) => {
    const data = await request.file();
    if (!data) return reply.code(400).send({ error: "Missing screenshot file." });
    const buffer = await data.toBuffer();
    try {
      return await saveScreenshot({ filename: data.filename, mimetype: data.mimetype, buffer });
    } catch (error) {
      return reply.code(400).send({ error: error instanceof Error ? error.message : "Upload failed." });
    }
  });

  app.get("/api/screenshots", async () => listScreenshots());

  app.get("/api/screenshots/:id/file", async (request, reply) => {
    const { id } = request.params as { id: string };
    const file = await getScreenshotFile(id);
    if (!file) return reply.code(404).send({ error: "Screenshot not found" });
    return reply.type("image/*").send(file.stream);
  });

  app.post("/api/screenshots/:id/analyze", async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await analyzeScreenshot(id);
    if (!result) return reply.code(404).send({ error: "Screenshot not found" });
    return result;
  });

  app.get("/api/screenshots/:id/matches", async (request) => {
    const { id } = request.params as { id: string };
    const result = await getScreenshotMatches(id);
    return result;
  });

  app.post("/api/screenshots/:id/matches", async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await matchScreenshot(id);
    if (!result) return reply.code(404).send({ error: "Screenshot not found" });
    return result;
  });
}
