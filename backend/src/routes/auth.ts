import type { FastifyInstance } from "fastify";
import {
  getAuthStatus,
  getDiscordLoginUrl,
  handleDiscordCallback,
  listUserGuilds,
  logoutDiscord
} from "../discord/oauthService";

function callbackHtml(title: string, body: string) {
  return `<!doctype html><html><head><title>${title}</title></head><body style="font-family:system-ui;background:#121314;color:#f2f2f2;padding:32px;line-height:1.5;"><h1>${title}</h1><p>${body}</p><p>You can close this window and return to Redux Finder.</p></body></html>`;
}

export async function registerAuthRoutes(app: FastifyInstance) {
  app.get("/auth/discord/login", async (_request, reply) => {
    try {
      return reply.redirect(getDiscordLoginUrl());
    } catch (error) {
      return reply
        .code(500)
        .type("text/html")
        .send(callbackHtml("Discord OAuth not configured", error instanceof Error ? error.message : "Missing config."));
    }
  });

  app.get("/auth/discord/callback", async (request, reply) => {
    const query = request.query as { code?: string; state?: string; error?: string };
    if (query.error) {
      return reply.code(400).type("text/html").send(callbackHtml("Discord connection cancelled", query.error));
    }
    if (!query.code || !query.state) {
      return reply
        .code(400)
        .type("text/html")
        .send(
          callbackHtml(
            "Discord connection failed",
            "Missing OAuth callback data. Start from the Redux Finder Connect Discord button, not by opening the callback URL directly. The callback URL must exactly match the Discord Developer Portal redirect URI."
          )
        );
    }

    try {
      const result = await handleDiscordCallback(query.code, query.state);
      return reply
        .type("text/html")
        .send(callbackHtml("Discord connected", `${result.username} connected. ${result.guildCount} guilds imported.`));
    } catch (error) {
      return reply
        .code(500)
        .type("text/html")
        .send(callbackHtml("Discord connection failed", error instanceof Error ? error.message : "OAuth callback failed."));
    }
  });

  app.get("/api/auth/me", async () => getAuthStatus());
  app.get("/api/discord/guilds", async () => listUserGuilds());
  app.post("/api/auth/logout", async () => logoutDiscord());
}
