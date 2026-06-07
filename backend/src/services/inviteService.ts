import { prisma } from "../db/client";

type InviteQuery = {
  q?: string;
  status?: string;
  sourceType?: string;
  tag?: string;
};

type DiscordInviteResponse = {
  code: string;
  guild?: {
    id: string;
    name: string;
  };
  approximate_member_count?: number;
};

export class DiscordRateLimitError extends Error {
  retryAfter?: number;

  constructor(retryAfter?: number) {
    super("Discord rate limit reached. Stopped checks without retrying.");
    this.retryAfter = retryAfter;
  }
}

export function normalizeInviteCode(input: string) {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Invite code is required.");

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "discord.gg") {
      const code = url.pathname.split("/").filter(Boolean)[0];
      if (code) return code;
    }
    if (host === "discord.com" || host === "discordapp.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "invite" && parts[1]) return parts[1];
    }
  } catch {
    // Fall through to raw-code handling.
  }

  const raw = trimmed.split(/[?#]/)[0];
  if (!/^[A-Za-z0-9-]{2,64}$/.test(raw)) throw new Error("Unsupported Discord invite format.");
  return raw;
}

export function mapCheckedInviteStatus(input: { guildId: string | null; joinedGuildIds: Set<string>; hasExistingInviteForGuild: boolean }) {
  if (input.guildId && input.joinedGuildIds.has(input.guildId)) return "joined";
  if (input.hasExistingInviteForGuild) return "duplicate";
  return "valid";
}

function mapInvite(
  invite: Awaited<ReturnType<typeof prisma.invite.findMany>>[number] & { findings?: Array<{ notes: string | null; tagsJson: string }> },
  joinedGuildIds = new Set<string>()
) {
  const finding = invite.findings?.[0];
  const tags = finding ? JSON.parse(finding.tagsJson) as string[] : [];
  const isJoined = invite.guildId ? joinedGuildIds.has(invite.guildId) : false;

  return {
    id: invite.id,
    inviteToken: invite.inviteCode,
    hash: invite.inviteCode,
    node: invite.guildName ?? "UNKNOWN",
    confidence: invite.confidence,
    status: isJoined ? "joined" : invite.status,
    interaction: "Open",
    timestamp: invite.lastCheckedAt?.toISOString() ?? invite.updatedAt.toISOString(),
    type: "invite_candidate",
    protocol: invite.sourceType ?? "public-web",
    notes: finding?.notes ?? "",
    inviteUrl: invite.inviteUrl,
    sourceType: invite.sourceType,
    tags,
    guildId: invite.guildId,
    guildName: invite.guildName,
    lastCheckedAt: invite.lastCheckedAt?.toISOString() ?? null,
    duplicateReason: invite.status === "duplicate" && invite.guildId
      ? `Duplicate guild ${invite.guildId}; another invite for this server already exists.`
      : undefined
  };
}

export async function listInvites(query: InviteQuery = {}) {
  const joinedGuildIds = new Set((await prisma.userGuild.findMany({ select: { guildId: true } })).map((guild) => guild.guildId));
  const where = {
    ...(query.sourceType && query.sourceType !== "all" ? { sourceType: query.sourceType } : {}),
    ...(query.q
      ? {
          OR: [
            { inviteCode: { contains: query.q } },
            { inviteUrl: { contains: query.q } },
            { guildName: { contains: query.q } },
            { sourceType: { contains: query.q } }
          ]
        }
      : {}),
    ...(query.tag && query.tag !== "all" ? { findings: { some: { tagsJson: { contains: query.tag } } } } : {})
  };

  const invites = await prisma.invite.findMany({
    where,
    include: { findings: { select: { notes: true, tagsJson: true }, take: 1 } },
    orderBy: [{ confidence: "desc" }, { updatedAt: "desc" }]
  });

  return invites
    .map((invite) => mapInvite(invite, joinedGuildIds))
    .filter((invite) => !query.status || query.status === "all" || invite.status === query.status);
}

export async function getInvite(id: string) {
  const joinedGuildIds = new Set((await prisma.userGuild.findMany({ select: { guildId: true } })).map((guild) => guild.guildId));
  const invite = await prisma.invite.findUnique({
    where: { id },
    include: { findings: { select: { notes: true, tagsJson: true }, take: 1 } }
  });

  return invite ? mapInvite(invite, joinedGuildIds) : null;
}

export async function updateInviteNotes(id: string, notes: string) {
  const finding = await prisma.finding.findFirst({ where: { inviteId: id } });

  if (finding) {
    await prisma.finding.update({ where: { id: finding.id }, data: { notes } });
  } else {
    await prisma.finding.create({
      data: {
        inviteId: id,
        confidence: 0,
        notes,
        tagsJson: JSON.stringify([])
      }
    });
  }

  return getInvite(id);
}

export async function checkInviteMock(inviteUrlOrCode: string) {
  const inviteCode = inviteUrlOrCode.trim().split("/").filter(Boolean).pop() ?? inviteUrlOrCode.trim();
  return {
    inviteCode,
    status: "manual",
    confidence: 50,
    message: "Mock check only. No Discord API call was made."
  };
}

async function getJoinedGuildIds() {
  return new Set((await prisma.userGuild.findMany({ select: { guildId: true } })).map((guild) => guild.guildId));
}

async function fetchDiscordInvite(code: string): Promise<DiscordInviteResponse> {
  const response = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`, {
    headers: { "User-Agent": "ReduxFinder/0.1 (+local desktop app)" }
  });

  if (response.status === 429) {
    const body = (await response.json().catch(() => ({}))) as { retry_after?: number };
    throw new DiscordRateLimitError(body.retry_after);
  }

  if (response.status === 404) {
    throw new Error("expired");
  }

  if (!response.ok) {
    throw new Error("unknown");
  }

  return response.json() as Promise<DiscordInviteResponse>;
}

export async function checkInvite(inviteUrlOrCode: string, sourceUrl?: string) {
  let code: string;
  try {
    code = normalizeInviteCode(inviteUrlOrCode);
  } catch {
    const invalid = await prisma.invite.upsert({
      where: { inviteCode: inviteUrlOrCode.trim() || "invalid-invite" },
      update: { status: "invalid", lastCheckedAt: new Date(), sourceUrl },
      create: {
        inviteCode: inviteUrlOrCode.trim() || "invalid-invite",
        inviteUrl: inviteUrlOrCode,
        status: "invalid",
        sourceUrl,
        sourceType: "manual",
        confidence: 0,
        lastCheckedAt: new Date()
      },
      include: { findings: { select: { notes: true, tagsJson: true }, take: 1 } }
    });
    return mapInvite(invalid);
  }

  try {
    const discordInvite = await fetchDiscordInvite(code);
    const joinedGuildIds = await getJoinedGuildIds();
    const guildId = discordInvite.guild?.id ?? null;
    const existingForGuild = guildId
      ? await prisma.invite.findFirst({ where: { guildId, NOT: { inviteCode: code } }, orderBy: { createdAt: "asc" } })
      : null;
    const status = mapCheckedInviteStatus({
      guildId,
      joinedGuildIds,
      hasExistingInviteForGuild: Boolean(existingForGuild)
    });

    const invite = await prisma.invite.upsert({
      where: { inviteCode: code },
      update: {
        inviteUrl: `https://discord.gg/${code}`,
        guildId,
        guildName: discordInvite.guild?.name ?? null,
        status,
        sourceUrl,
        sourceType: "discord-invite",
        confidence: status === "duplicate" ? 55 : 96,
        memberCount: discordInvite.approximate_member_count ?? null,
        lastCheckedAt: new Date()
      },
      create: {
        inviteCode: code,
        inviteUrl: `https://discord.gg/${code}`,
        guildId,
        guildName: discordInvite.guild?.name ?? null,
        status,
        sourceUrl,
        sourceType: "discord-invite",
        confidence: status === "duplicate" ? 55 : 96,
        memberCount: discordInvite.approximate_member_count ?? null,
        lastCheckedAt: new Date()
      },
      include: { findings: { select: { notes: true, tagsJson: true }, take: 1 } }
    });

    return mapInvite(invite, joinedGuildIds);
  } catch (error) {
    if (error instanceof DiscordRateLimitError) throw error;

    const status = error instanceof Error && error.message === "expired" ? "expired" : "unknown";
    const invite = await prisma.invite.upsert({
      where: { inviteCode: code },
      update: { status, sourceUrl, sourceType: "discord-invite", confidence: 0, lastCheckedAt: new Date() },
      create: {
        inviteCode: code,
        inviteUrl: `https://discord.gg/${code}`,
        status,
        sourceUrl,
        sourceType: "discord-invite",
        confidence: 0,
        lastCheckedAt: new Date()
      },
      include: { findings: { select: { notes: true, tagsJson: true }, take: 1 } }
    });
    return mapInvite(invite);
  }
}

export async function checkInvitesBatch(invites: string[]) {
  const results = [];
  for (const invite of invites) {
    results.push(await checkInvite(invite));
    await new Promise((resolve) => setTimeout(resolve, 750));
  }
  return results;
}
