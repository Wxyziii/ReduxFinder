import { getBackendEnv } from "../utils/env";

export type AiPlatform = "RAGE:MP" | "alt:V" | "FiveM" | "singleplayer" | "unknown";
export type AiContentType =
  | "Redux"
  | "ReShade"
  | "ENB"
  | "visualsettings.dat"
  | "timecycle"
  | "tracers"
  | "graphics pack"
  | "unrelated";

export type AiRankInput = {
  title: string;
  snippet?: string | null;
  url: string;
  invite?: {
    inviteCode: string;
    status: string;
    guildName?: string | null;
  } | null;
  tags: string[];
};

export type AiRankOutput = {
  confidence: number;
  platform: AiPlatform;
  contentType: AiContentType;
  possibleModName: string | null;
  tags: string[];
  reason: string;
  manualCheckReason: string | null;
};

export class AiSetupError extends Error {}
export class AiProviderError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.statusCode = statusCode;
  }
}

function clampConfidence(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function keywordRank(input: AiRankInput): AiRankOutput {
  const text = `${input.title} ${input.snippet ?? ""} ${input.url}`.toLowerCase();
  const tags = new Set(input.tags);
  const add = (tag: string, pattern: RegExp) => {
    if (pattern.test(text)) tags.add(tag);
  };

  add("redux", /redux/);
  add("reshade", /reshade/);
  add("visualsettings", /visualsettings\.dat|visualsettings/);
  add("timecycle", /timecycle/);
  add("tracers", /tracers?/);
  add("graphics-pack", /graphics pack|graphics mod|visual pack/);

  const platform: AiPlatform = /rage:?mp|rage mp/.test(text)
    ? "RAGE:MP"
    : /alt:?v|alt v/.test(text)
      ? "alt:V"
      : /fivem/.test(text)
        ? "FiveM"
        : /singleplayer|single player/.test(text)
          ? "singleplayer"
          : "unknown";

  const contentType: AiContentType = /redux/.test(text)
    ? "Redux"
    : /reshade/.test(text)
      ? "ReShade"
      : /enb/.test(text)
        ? "ENB"
        : /visualsettings/.test(text)
          ? "visualsettings.dat"
          : /timecycle/.test(text)
            ? "timecycle"
            : /tracers?/.test(text)
              ? "tracers"
              : /graphics pack|visual pack/.test(text)
                ? "graphics pack"
                : "unrelated";

  const tagScore = Array.from(tags).length * 9;
  const inviteScore = input.invite ? 18 : 0;
  const platformScore = platform === "unknown" ? 0 : 18;
  const contentScore = contentType === "unrelated" ? 0 : 22;
  const confidence = clampConfidence(20 + tagScore + inviteScore + platformScore + contentScore);

  return {
    confidence,
    platform,
    contentType,
    possibleModName: contentType === "unrelated" ? null : input.title.slice(0, 80),
    tags: Array.from(tags),
    reason: contentType === "unrelated" ? "No strong graphics or platform terms found." : `${contentType} terms found in public source metadata.`,
    manualCheckReason: confidence < 65 ? "Low confidence; review source manually." : null
  };
}

const rankSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    confidence: { type: "integer", minimum: 0, maximum: 100 },
    platform: { type: "string", enum: ["RAGE:MP", "alt:V", "FiveM", "singleplayer", "unknown"] },
    contentType: {
      type: "string",
      enum: ["Redux", "ReShade", "ENB", "visualsettings.dat", "timecycle", "tracers", "graphics pack", "unrelated"]
    },
    possibleModName: { type: ["string", "null"] },
    tags: { type: "array", items: { type: "string" } },
    reason: { type: "string" },
    manualCheckReason: { type: ["string", "null"] }
  },
  required: ["confidence", "platform", "contentType", "possibleModName", "tags", "reason", "manualCheckReason"]
};

function parseOpenAiOutput(body: unknown): AiRankOutput {
  const outputText = (body as { output_text?: string }).output_text;
  if (outputText) return normalizeRank(JSON.parse(outputText) as AiRankOutput);

  const output = (body as { output?: Array<{ content?: Array<{ text?: string }> }> }).output ?? [];
  const text = output.flatMap((item) => item.content ?? []).map((content) => content.text).find(Boolean);
  if (!text) throw new AiProviderError("OpenAI response did not include text output.");
  return normalizeRank(JSON.parse(text) as AiRankOutput);
}

function parseOpenRouterOutput(body: unknown): AiRankOutput {
  const text = (body as { choices?: Array<{ message?: { content?: string | null } }> }).choices?.[0]?.message?.content;
  if (!text) throw new AiProviderError("OpenRouter response did not include message content.");
  return normalizeRank(JSON.parse(text) as AiRankOutput);
}

function normalizeRank(rank: AiRankOutput): AiRankOutput {
  return { ...rank, confidence: clampConfidence(rank.confidence), tags: Array.from(new Set(rank.tags ?? [])) };
}

async function rankWithOpenAi(input: AiRankInput): Promise<AiRankOutput> {
  const env = getBackendEnv();
  if (!env.aiApiKey) throw new AiSetupError("AI_API_KEY is missing. Add a key or use AI_PROVIDER=mock.");

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.aiApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.aiModel,
      input: [
        {
          role: "system",
          content:
            "Rank public GTA V graphics/modding leads. Do not browse. Do not invent links. Return only schema JSON. Keep reason short."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "redux_finder_rank",
          strict: true,
          schema: rankSchema
        }
      }
    })
  });

  if (response.status === 429) throw new AiProviderError("AI provider rate limit reached.", 429);
  if (!response.ok) throw new AiProviderError(`AI provider returned ${response.status}.`, response.status);
  return parseOpenAiOutput(await response.json());
}

async function rankWithOpenRouter(input: AiRankInput): Promise<AiRankOutput> {
  const env = getBackendEnv();
  if (!env.openRouterApiKey) throw new AiSetupError("OPENROUTER_API_KEY is missing. Add a key or use AI_PROVIDER=mock.");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openRouterApiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5173",
      "X-OpenRouter-Title": "Redux Finder"
    },
    body: JSON.stringify({
      model: env.aiModel,
      messages: [
        {
          role: "system",
          content:
            "Rank public GTA V graphics/modding leads. Do not browse. Do not use tools. Do not invent links. Return only schema JSON. Keep reason short."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "redux_finder_rank",
          strict: true,
          schema: rankSchema
        }
      }
    })
  });

  if (response.status === 429) throw new AiProviderError("OpenRouter rate limit reached.", 429);
  if (!response.ok) throw new AiProviderError(`OpenRouter returned ${response.status}.`, response.status);
  return parseOpenRouterOutput(await response.json());
}

export async function rankWithProvider(input: AiRankInput): Promise<AiRankOutput> {
  const provider = getBackendEnv().aiProvider.toLowerCase();
  if (!provider || provider === "mock") return keywordRank(input);
  if (provider === "openai") return rankWithOpenAi(input);
  if (provider === "openrouter") return rankWithOpenRouter(input);
  throw new AiSetupError(`Unsupported AI_PROVIDER "${provider}". Supported providers: "mock", "openai", "openrouter".`);
}
