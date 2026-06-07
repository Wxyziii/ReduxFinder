import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { AiProviderError, AiSetupError, rankSource, rankSourcesBatch } from "../ai/rankLead";

const batchBodySchema = z.object({
  sourceIds: z.array(z.string().min(1)).optional()
});

export async function registerAiRoutes(app: FastifyInstance) {
  app.post("/api/ai/rank/:sourceId", async (request, reply) => {
    const { sourceId } = request.params as { sourceId: string };
    try {
      const result = await rankSource(sourceId);
      if (!result) return reply.code(404).send({ error: "Source not found" });
      return result;
    } catch (error) {
      if (error instanceof AiSetupError) return reply.code(400).send({ error: error.message });
      if (error instanceof AiProviderError) return reply.code(error.statusCode).send({ error: error.message });
      return reply.code(500).send({ error: "AI ranking failed." });
    }
  });

  app.post("/api/ai/rank-batch", async (request, reply) => {
    const parsed = batchBodySchema.safeParse(request.body ?? {});
    if (!parsed.success) return reply.code(400).send({ error: "Invalid AI rank batch payload" });
    try {
      return await rankSourcesBatch(parsed.data.sourceIds);
    } catch (error) {
      if (error instanceof AiSetupError) return reply.code(400).send({ error: error.message });
      if (error instanceof AiProviderError) return reply.code(error.statusCode).send({ error: error.message });
      return reply.code(500).send({ error: "AI batch ranking failed." });
    }
  });
}
