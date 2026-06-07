import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { getDashboardStats, listFindings, listSources } from "../services/sourceService";
import { recheckSource, runPublicSearch, SearchProviderError, SearchSetupError } from "../search/searchService";

const searchBodySchema = z.object({
  query: z.string().min(2).max(200),
  tags: z.array(z.string().min(1).max(40)).optional()
});

export async function registerDashboardRoutes(app: FastifyInstance) {
  app.get("/api/dashboard/stats", async () => getDashboardStats());
  app.get("/api/sources", async () => listSources());
  app.get("/api/search/results", async () => listSources());
  app.get("/api/findings", async () => listFindings());

  app.post("/api/search", async (request, reply) => {
    const parsed = searchBodySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid search payload" });
    try {
      return await runPublicSearch(parsed.data.query, parsed.data.tags ?? []);
    } catch (error) {
      if (error instanceof SearchSetupError) return reply.code(400).send({ error: error.message });
      if (error instanceof SearchProviderError) return reply.code(error.statusCode).send({ error: error.message });
      return reply.code(500).send({ error: "Search failed." });
    }
  });

  app.post("/api/sources/:id/recheck", async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await recheckSource(id);
    if (!result) return reply.code(404).send({ error: "Source not found" });
    return result;
  });
}
