import crypto from "node:crypto";
import { prisma } from "../db/client";
import { getBackendEnv } from "../utils/env";

const DISCORD_API_BASE = "https://discord.com/api/v10";
const OAUTH_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";
const OAUTH_TOKEN_URL = "https://discord.com/api/oauth2/token";
const pendingStates = new Set<string>();

type DiscordTokenResponse = {
  access_token: string;
  token_type: string;
  scope: string;
};

type DiscordUser = {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
};

type DiscordGuild = {
  id: string;
  name: string;
  icon?: string | null;
  owner?: boolean;
  permissions?: string;
};

export function getDiscordLoginUrl() {
  const env = getBackendEnv();
  if (!env.discordClientId || !env.discordClientSecret) {
    throw new Error("Discord OAuth is not configured. Add DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET to .env.");
  }

  const state = crypto.randomBytes(24).toString("hex");
  pendingStates.add(state);

  const params = new URLSearchParams({
    client_id: env.discordClientId,
    redirect_uri: env.discordRedirectUri,
    response_type: "code",
    scope: "identify guilds",
    state,
    prompt: "consent"
  });

  return `${OAUTH_AUTHORIZE_URL}?${params.toString()}`;
}

export async function handleDiscordCallback(code: string, state: string) {
  if (!pendingStates.has(state)) {
    throw new Error("Invalid OAuth state.");
  }
  pendingStates.delete(state);

  const env = getBackendEnv();
  const tokenResponse = await fetch(OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.discordClientId,
      client_secret: env.discordClientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: env.discordRedirectUri
    })
  });

  if (!tokenResponse.ok) {
    const body = (await tokenResponse.json().catch(() => ({}))) as { error?: string; error_description?: string };
    const detail = body.error_description ?? body.error ?? `HTTP ${tokenResponse.status}`;
    throw new Error(`Discord token exchange failed: ${detail}`);
  }

  const token = (await tokenResponse.json()) as DiscordTokenResponse;
  const authHeader = `${token.token_type} ${token.access_token}`;

  const [userResponse, guildsResponse] = await Promise.all([
    fetch(`${DISCORD_API_BASE}/users/@me`, { headers: { Authorization: authHeader } }),
    fetch(`${DISCORD_API_BASE}/users/@me/guilds`, { headers: { Authorization: authHeader } })
  ]);

  if (!userResponse.ok || !guildsResponse.ok) {
    throw new Error("Discord profile or guild fetch failed.");
  }

  const user = (await userResponse.json()) as DiscordUser;
  const guilds = (await guildsResponse.json()) as DiscordGuild[];

  await prisma.$transaction(async (tx) => {
    await tx.userGuild.deleteMany();
    await tx.userAccount.deleteMany();

    const account = await tx.userAccount.create({
      data: {
        discordId: user.id,
        username: user.username,
        globalName: user.global_name ?? null,
        avatar: user.avatar ?? null
      }
    });

    if (guilds.length > 0) {
      await tx.userGuild.createMany({
        data: guilds.map((guild) => ({
          guildId: guild.id,
          name: guild.name,
          icon: guild.icon ?? null,
          owner: guild.owner ?? null,
          permissions: guild.permissions ?? null,
          userAccountId: account.id
        }))
      });
    }
  });

  return { username: user.global_name ?? user.username, guildCount: guilds.length };
}

export async function getAuthStatus() {
  const account = await prisma.userAccount.findFirst({
    orderBy: { connectedAt: "desc" },
    include: { _count: { select: { guilds: true } } }
  });

  if (!account) return { connected: false, user: null, guildCount: 0 };

  return {
    connected: true,
    user: {
      id: account.discordId,
      username: account.username,
      globalName: account.globalName,
      avatar: account.avatar
    },
    guildCount: account._count.guilds
  };
}

export async function listUserGuilds() {
  return prisma.userGuild.findMany({ orderBy: { name: "asc" } });
}

export async function logoutDiscord() {
  await prisma.$transaction([prisma.userGuild.deleteMany(), prisma.userAccount.deleteMany()]);
  return { connected: false };
}
