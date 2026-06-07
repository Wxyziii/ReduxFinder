import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  DiscordRateLimitError,
  checkInvite,
  checkInviteMock,
  checkInvitesBatch,
  getInvite,
  listInvites,
  updateInviteNotes
} from "../services/inviteService";

const notesBodySchema = z.object({ notes: z.string().max(5000) });
const mockCheckBodySchema = z.object({ inviteUrlOrCode: z.string().min(1).max(200) });
const checkBodySchema = z.object({ inviteUrlOrCode: z.string().min(1).max(200), sourceUrl: z.string().url().optional() });
const batchBodySchema = z.object({ invites: z.array(z.string().min(1).max(200)).min(1).max(25) });

export async function registerInviteRoutes(app: FastifyInstance) {
  app.get("/api/invites", async (request) => {
    const query = request.query as { q?: string; status?: string; sourceType?: string; tag?: string };
    return listInvites(query);
  });

  app.get("/api/invites/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const invite = await getInvite(id);
    if (!invite) return reply.code(404).send({ error: "Invite not found" });
    return invite;
  });

  app.patch("/api/invites/:id/notes", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = notesBodySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid notes payload" });

    const invite = await updateInviteNotes(id, parsed.data.notes);
    if (!invite) return reply.code(404).send({ error: "Invite not found" });
    return invite;
  });

  app.post("/api/invites/check-mock", async (request, reply) => {
    const parsed = mockCheckBodySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid invite payload" });
    return checkInviteMock(parsed.data.inviteUrlOrCode);
  });

  app.post("/api/invites/check", async (request, reply) => {
    const parsed = checkBodySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid invite payload" });
    try {
      return await checkInvite(parsed.data.inviteUrlOrCode, parsed.data.sourceUrl);
    } catch (error) {
      if (error instanceof DiscordRateLimitError) {
        return reply.code(429).send({ error: error.message, retryAfter: error.retryAfter });
      }
      return reply.code(500).send({ error: "Invite check failed." });
    }
  });

  app.post("/api/invites/check-batch", async (request, reply) => {
    const parsed = batchBodySchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid invite batch payload" });
    try {
      return await checkInvitesBatch(parsed.data.invites);
    } catch (error) {
      if (error instanceof DiscordRateLimitError) {
        return reply.code(429).send({ error: error.message, retryAfter: error.retryAfter });
      }
      return reply.code(500).send({ error: "Batch invite check failed." });
    }
  });
}
