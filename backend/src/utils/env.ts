import "dotenv/config";

export function getBackendEnv() {
  return {
    port: Number(process.env.BACKEND_PORT ?? 8787),
    databaseUrl: process.env.DATABASE_URL ?? "file:./dev.db",
    discordClientId: process.env.DISCORD_CLIENT_ID ?? "",
    discordClientSecret: process.env.DISCORD_CLIENT_SECRET ?? "",
    discordRedirectUri: process.env.DISCORD_REDIRECT_URI ?? "http://localhost:8787/auth/discord/callback",
    searchProvider: process.env.SEARCH_PROVIDER ?? "",
    searchApiKey: process.env.SEARCH_API_KEY ?? "",
    aiProvider: process.env.AI_PROVIDER ?? "mock",
    aiApiKey: process.env.AI_API_KEY ?? "",
    openRouterApiKey: process.env.OPENROUTER_API_KEY ?? process.env.AI_API_KEY ?? "",
    aiModel: process.env.AI_MODEL ?? "gpt-5.2-mini"
  };
}
