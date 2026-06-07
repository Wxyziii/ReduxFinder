import { prisma } from "../db/client";
import { checkInvite } from "../services/inviteService";
import { getBackendEnv } from "../utils/env";

type SearchResult = {
  title: string;
  url: string;
  snippet?: string;
};

type SerpApiResponse = {
  error?: string;
  organic_results?: Array<{
    title?: string;
    link?: string;
    snippet?: string;
  }>;
};

type YouTubeSearchResponse = {
  error?: string;
  video_results?: Array<{
    title?: string;
    link?: string;
    video_id?: string;
    channel?: { name?: string };
    description?: string;
  }>;
};

type YouTubeVideoResponse = {
  error?: string;
  title?: string;
  description?: {
    content?: string;
    links?: Array<{
      text?: string;
      url?: string;
    }>;
  };
  channel?: { name?: string };
};

const invitePattern = /\b(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/([A-Za-z0-9-]{2,64})\b/gi;
const noisyHosts = new Set([
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "instagram.com",
  "facebook.com",
  "twitch.tv",
  "vkvideo.ru"
]);

const searchExclusions = "-site:youtube.com -site:youtu.be -site:tiktok.com -site:instagram.com -site:facebook.com -site:twitch.tv";

export class SearchSetupError extends Error {}
export class SearchProviderError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.statusCode = statusCode;
  }
}

function detectTags(text: string) {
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

function hostnameOf(url: string) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isNoisySearchResult(result: SearchResult) {
  const host = hostnameOf(result.url);
  return Array.from(noisyHosts).some((blockedHost) => host === blockedHost || host.endsWith(`.${blockedHost}`));
}

export function buildFocusedSearchQueries(query: string, tags: string[] = []) {
  const cleanQuery = query.trim();
  const tagText = tags.length ? tags.join(" ") : "redux reshade visualsettings timecycle tracers";
  const russianTerms = "гта 5 графика моды сервер дискорд редукс решейд таймцикл визуалсеттингс";
  const inviteTerms = '("discord.gg" OR "discord.com/invite" OR "discordapp.com/invite")';

  return Array.from(new Set([
    `${cleanQuery} discord server GTA 5 graphics mod ${searchExclusions}`,
    `${cleanQuery} дискорд сервер гта 5 графика моды ${searchExclusions}`,
    `${cleanQuery} ${inviteTerms} ${searchExclusions}`,
    `${cleanQuery} ${tagText} ("discord" OR "дискорд") ${searchExclusions}`,
    `${cleanQuery} ${russianTerms} ${inviteTerms} ${searchExclusions}`,
    `RAGE:MP alt:V GTA 5 ${russianTerms} ${inviteTerms} ${searchExclusions}`,
    `${cleanQuery} site:discord.gg`,
    `${cleanQuery} site:discord.com/invite`
  ]));
}

export function extractInviteUrls(...parts: Array<string | null | undefined>) {
  const text = parts.filter(Boolean).join(" ");
  const urls = new Set<string>();
  for (const match of text.matchAll(invitePattern)) {
    const full = match[0].startsWith("http") ? match[0] : `https://${match[0]}`;
    urls.add(full);
  }
  return Array.from(urls);
}

async function searchWithSerpApi(query: string): Promise<SearchResult[]> {
  const env = getBackendEnv();
  if (!env.searchApiKey) {
    throw new SearchSetupError("SEARCH_API_KEY is missing. Add a SerpAPI key to .env to run public web search.");
  }

  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google");
  url.searchParams.set("q", query);
  url.searchParams.set("api_key", env.searchApiKey);
  url.searchParams.set("num", "10");

  const response = await fetch(url);
  if (response.status === 429) throw new SearchProviderError("Search provider rate limit reached.", 429);
  if (!response.ok) throw new SearchProviderError(`Search provider returned ${response.status}.`, response.status);

  const body = (await response.json()) as SerpApiResponse;
  if (body.error) {
    if (/hasn'?t returned any results|no results/i.test(body.error)) return [];
    throw new SearchProviderError(body.error);
  }

  return (body.organic_results ?? [])
    .filter((result) => result.title && result.link)
    .map((result) => ({
      title: result.title as string,
      url: result.link as string,
      snippet: result.snippet
    }));
}

async function searchYouTubeVideos(query: string, apiKey: string) {
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "youtube");
  url.searchParams.set("search_query", `${query} majestic rp fragmovie discord`);
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url);
  if (response.status === 429) throw new SearchProviderError("Search provider rate limit reached.", 429);
  if (!response.ok) throw new SearchProviderError(`YouTube search provider returned ${response.status}.`, response.status);

  const body = (await response.json()) as YouTubeSearchResponse;
  if (body.error) {
    if (/hasn'?t returned any results|no results/i.test(body.error)) return [];
    throw new SearchProviderError(body.error);
  }

  return (body.video_results ?? [])
    .filter((video) => video.title && video.link && video.video_id)
    .slice(0, 6)
    .map((video) => ({
      title: video.title as string,
      url: video.link as string,
      videoId: video.video_id as string,
      snippet: [video.channel?.name, video.description].filter(Boolean).join(" - ")
    }));
}

async function getYouTubeVideoDescription(video: { title: string; url: string; videoId: string; snippet?: string }, apiKey: string): Promise<SearchResult> {
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "youtube_video");
  url.searchParams.set("v", video.videoId);
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url);
  if (response.status === 429) throw new SearchProviderError("Search provider rate limit reached.", 429);
  if (!response.ok) return { title: video.title, url: video.url, snippet: video.snippet };

  const body = (await response.json()) as YouTubeVideoResponse;
  if (body.error) return { title: video.title, url: video.url, snippet: video.snippet };

  const descriptionLinks = body.description?.links?.flatMap((link) => [link.text, link.url]).filter(Boolean).join(" ") ?? "";
  const description = [body.channel?.name, body.description?.content, descriptionLinks].filter(Boolean).join(" ");

  return {
    title: body.title ?? video.title,
    url: video.url,
    snippet: description || video.snippet
  };
}

async function searchYouTubeDescriptions(query: string, apiKey: string): Promise<SearchResult[]> {
  const videos = await searchYouTubeVideos(query, apiKey);
  const results = [];
  for (const video of videos) {
    results.push(await getYouTubeVideoDescription(video, apiKey));
  }
  return results;
}

export async function runPublicSearch(query: string, tags: string[] = []) {
  const env = getBackendEnv();
  const provider = (env.searchProvider || "serpapi").toLowerCase();
  if (provider !== "serpapi") {
    throw new SearchSetupError(`Unsupported SEARCH_PROVIDER "${env.searchProvider}". Phase 08 supports "serpapi".`);
  }

  const queries = buildFocusedSearchQueries(query, tags);
  const rawResults = [];
  for (const focusedQuery of queries) {
    const nextResults = await searchWithSerpApi(focusedQuery);
    rawResults.push(...nextResults);
  }
  const youtubeResults = await searchYouTubeDescriptions(query, env.searchApiKey);
  rawResults.push(...youtubeResults.map((result) => ({ ...result, sourceType: "youtube" })));

  const seenUrls = new Set<string>();
  const results = rawResults
    .filter((result) => !isNoisySearchResult(result))
    .filter((result) => {
      const key = result.url.toLowerCase();
      if (seenUrls.has(key)) return false;
      seenUrls.add(key);
      return true;
    })
    .sort((a, b) => extractInviteUrls(b.title, b.snippet, b.url).length - extractInviteUrls(a.title, a.snippet, a.url).length);
  const storedSources = [];
  const checkedInvites = [];

  for (const result of results) {
    const sourceType = "sourceType" in result && typeof result.sourceType === "string" ? result.sourceType : provider;
    const sourceTags = Array.from(new Set([...detectTags(`${result.title} ${result.snippet ?? ""} ${result.url}`), ...tags]));
    const source = await prisma.source.upsert({
      where: { url: result.url },
      update: {
        title: result.title,
        snippet: result.snippet ?? null,
        sourceType,
        foundAt: new Date()
      },
      create: {
        url: result.url,
        title: result.title,
        snippet: result.snippet ?? null,
        sourceType,
        foundAt: new Date()
      }
    });
    storedSources.push({ ...source, tags: sourceTags });

    const inviteUrls = extractInviteUrls(result.title, result.snippet, result.url);
    for (const inviteUrl of inviteUrls) {
      checkedInvites.push(await checkInvite(inviteUrl, result.url));
      await new Promise((resolve) => setTimeout(resolve, 750));
    }
  }

  return {
    query,
    queries,
    provider,
    sourceCount: storedSources.length,
    inviteCount: checkedInvites.length,
    sources: storedSources,
    invites: checkedInvites,
    message: checkedInvites.length > 0
      ? `Focused search completed across Google and ${youtubeResults.length} YouTube descriptions.`
      : `Focused search completed across Google and ${youtubeResults.length} YouTube descriptions. No Discord invite found; sources need manual review.`
  };
}

export async function recheckSource(id: string) {
  const source = await prisma.source.findUnique({ where: { id } });
  if (!source) return null;

  const inviteUrls = extractInviteUrls(source.title, source.snippet, source.url);
  if (inviteUrls.length === 0) {
    return { sourceId: source.id, inviteCount: 0, invites: [], message: "No invite found in stored source fields." };
  }

  const invites = [];
  for (const inviteUrl of inviteUrls) {
    invites.push(await checkInvite(inviteUrl, source.url));
    await new Promise((resolve) => setTimeout(resolve, 750));
  }
  return { sourceId: source.id, inviteCount: invites.length, invites, message: "Source rechecked." };
}
