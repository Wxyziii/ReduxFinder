import { prisma } from "../db/client";
import { extractInviteUrls } from "../search/searchService";
import { AiProviderError, AiSetupError, rankWithProvider } from "./aiProvider";

function tagsFromText(text: string) {
  const checks: Array<[string, RegExp]> = [
    ["redux", /redux/i],
    ["reshade", /reshade/i],
    ["visualsettings", /visualsettings\.dat|visualsettings/i],
    ["timecycle", /timecycle/i],
    ["tracers", /tracers?/i],
    ["ragemp", /rage:?mp|rage mp/i],
    ["altv", /alt:?v|alt v/i]
  ];
  return checks.filter(([, pattern]) => pattern.test(text)).map(([tag]) => tag);
}

export async function rankSource(sourceId: string) {
  const source = await prisma.source.findUnique({ where: { id: sourceId } });
  if (!source) return null;

  const invite = await prisma.invite.findFirst({
    where: { sourceUrl: source.url },
    orderBy: { updatedAt: "desc" }
  });

  const input = {
    title: source.title,
    snippet: source.snippet,
    url: source.url,
    invite: invite
      ? {
          inviteCode: invite.inviteCode,
          status: invite.status,
          guildName: invite.guildName
        }
      : null,
    tags: Array.from(new Set([...tagsFromText(`${source.title} ${source.snippet ?? ""} ${source.url}`), ...extractInviteUrls(source.title, source.snippet, source.url).map(() => "discord-invite")]))
  };

  const rank = await rankWithProvider(input);

  const updated = await prisma.source.update({
    where: { id: source.id },
    data: {
      aiConfidence: rank.confidence,
      aiReason: rank.reason,
      aiPlatform: rank.platform,
      aiContentType: rank.contentType,
      aiPossibleModName: rank.possibleModName,
      aiTagsJson: JSON.stringify(rank.tags),
      aiManualReason: rank.manualCheckReason,
      aiRankedAt: new Date()
    }
  });

  return { sourceId: updated.id, ...rank, rankedAt: updated.aiRankedAt?.toISOString() };
}

export async function rankSourcesBatch(sourceIds?: string[]) {
  const sources = await prisma.source.findMany({
    where: sourceIds?.length ? { id: { in: sourceIds } } : undefined,
    orderBy: { foundAt: "desc" },
    take: sourceIds?.length ? undefined : 25
  });

  const results = [];
  for (const source of sources) {
    results.push(await rankSource(source.id));
  }
  return results.filter(Boolean);
}

export { AiProviderError, AiSetupError };
