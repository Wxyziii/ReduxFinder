import { prisma } from "../db/client";
import { extractInviteUrls } from "../search/searchService";

function tagsFromIndex(index: number) {
  const tags = ["redux", "reshade", "visualsettings", "timecycle", "tracers"];
  return [tags[index % tags.length], tags[(index + 2) % tags.length]];
}

export async function listSources() {
  const sources = await prisma.source.findMany({ orderBy: { foundAt: "desc" } });
  const sourceUrls = sources.map((source) => source.url);
  const invites = await prisma.invite.findMany({
    where: { sourceUrl: { in: sourceUrls } },
    select: { sourceUrl: true, status: true }
  });
  const inviteStatusBySource = new Map(invites.map((invite) => [invite.sourceUrl, invite.status]));

  return sources.map((source, index) => ({
    id: source.id,
    hash: source.url.replace(/^https?:\/\//, "").slice(0, 18),
    node: source.sourceType,
    age: `${Math.max(1, Math.round((Date.now() - source.foundAt.getTime()) / 60000))}m ago`,
    confidence: source.aiConfidence ?? [94, 88, 82, 77, 71, 69, 64, 58][index % 8],
    sourceType: source.sourceType,
    tags: tagsFromIndex(index),
    timestamp: source.foundAt.toISOString(),
    type: "public_source",
    protocol: source.sourceType,
    notes: source.snippet ?? "",
    title: source.title,
    url: source.url,
    snippet: source.snippet,
    inviteStatus: inviteStatusBySource.get(source.url) ?? (extractInviteUrls(source.title, source.snippet, source.url).length > 0 ? "unknown" : "manual-check-needed"),
    aiConfidence: source.aiConfidence,
    aiReason: source.aiReason,
    aiPlatform: source.aiPlatform,
    aiContentType: source.aiContentType,
    aiPossibleModName: source.aiPossibleModName,
    aiTags: source.aiTagsJson ? JSON.parse(source.aiTagsJson) as string[] : [],
    aiManualReason: source.aiManualReason,
    aiRankedAt: source.aiRankedAt?.toISOString() ?? null
  }));
}

export async function listFindings() {
  return prisma.finding.findMany({
    include: { invite: true, server: true },
    orderBy: { confidence: "desc" }
  });
}

export async function getDashboardStats() {
  const [totalLeads, validInvites, alreadyJoined, highConfidenceMatches, recentActivity] = await Promise.all([
    prisma.invite.count(),
    prisma.invite.count({ where: { status: "valid" } }),
    prisma.server.count({ where: { alreadyJoined: true } }),
    prisma.finding.count({ where: { confidence: { gte: 80 } } }),
    prisma.activityItem.findMany({ orderBy: { createdAt: "desc" }, take: 10 })
  ]);

  return {
    totalLeads,
    validInvites,
    alreadyJoined,
    duplicatesRemoved: 0,
    highConfidenceMatches,
    cards: [
      { label: "Total Leads", value: String(totalLeads) },
      { label: "Valid Invites", value: String(validInvites) },
      { label: "Already Joined", value: String(alreadyJoined) },
      { label: "Duplicates", value: "0" },
      { label: "High Confidence", value: String(highConfidenceMatches) },
      { label: "Sources", value: String(await prisma.source.count()) }
    ],
    recentActivity: recentActivity.map((item) => ({
      id: item.label,
      hash: item.hash ?? "n/a",
      node: item.node ?? "UNKNOWN",
      confidence: item.confidence ?? 0,
      status: item.status,
      timestamp: item.createdAt.toISOString()
    })),
    distribution: [
      { label: "public-web", value: 72 },
      { label: "manual", value: 54 },
      { label: "discord-invite", value: 48 },
      { label: "unknown", value: 36 }
    ],
    telemetry: { coreLoad: 78, bufferIntegrity: 92 },
    syslog: [
      "[API] Local Fastify backend online",
      "[DB] SQLite seed data loaded",
      "[INT] Mock invite leads available",
      "[SAFE] External Discord/search calls disabled"
    ],
    activePeers: Array.from({ length: 6 }, (_, index) => ({
      ip: `127.0.0.${index + 1}`,
      node: `LOCAL-${index}`,
      status: "ACTIVE"
    }))
  };
}
