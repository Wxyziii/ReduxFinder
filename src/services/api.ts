import type { AuthStatus, DashboardStats, GridResult, InviteLead, ScreenshotMatch, ScreenshotRecord, UserGuild } from "../types";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL ?? "http://127.0.0.1:8787";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    ...init
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function queryString(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && value !== "all") searchParams.set(key, value);
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const api = {
  health: () => request<{ ok: boolean }>("/api/health"),
  authMe: () => request<AuthStatus>("/api/auth/me"),
  discordGuilds: () => request<UserGuild[]>("/api/discord/guilds"),
  discordLoginUrl: () => `${API_BASE_URL}/auth/discord/login`,
  logout: () => request<{ connected: false }>("/api/auth/logout", { method: "POST", body: "{}" }),
  dashboardStats: () => request<DashboardStats>("/api/dashboard/stats"),
  sources: () => request<GridResult[]>("/api/sources"),
  search: (query: string, tags: string[] = []) =>
    request<{ message: string; sourceCount: number; inviteCount: number }>("/api/search", {
      method: "POST",
      body: JSON.stringify({ query, tags })
    }),
  recheckSource: (id: string) =>
    request<{ sourceId: string; inviteCount: number; message: string }>(`/api/sources/${id}/recheck`, {
      method: "POST",
      body: "{}"
    }),
  rankSource: (id: string) =>
    request<{ sourceId: string; confidence: number; reason: string }>(`/api/ai/rank/${id}`, {
      method: "POST",
      body: "{}"
    }),
  rankSourcesBatch: (sourceIds?: string[]) =>
    request<Array<{ sourceId: string; confidence: number; reason: string }>>("/api/ai/rank-batch", {
      method: "POST",
      body: JSON.stringify({ sourceIds })
    }),
  screenshots: () => request<ScreenshotRecord[]>("/api/screenshots"),
  screenshotFileUrl: (id: string) => `${API_BASE_URL}/api/screenshots/${id}/file`,
  uploadScreenshot: async (file: File) => {
    const body = new FormData();
    body.set("file", file);
    const response = await fetch(`${API_BASE_URL}/api/screenshots/upload`, { method: "POST", body });
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error ?? "Upload failed");
    return response.json() as Promise<ScreenshotRecord>;
  },
  analyzeScreenshot: (id: string) =>
    request<ScreenshotRecord>(`/api/screenshots/${id}/analyze`, {
      method: "POST",
      body: "{}"
    }),
  matchScreenshot: (id: string) =>
    request<ScreenshotMatch[]>(`/api/screenshots/${id}/matches`, {
      method: "POST",
      body: "{}"
    }),
  screenshotMatches: (id: string) => request<ScreenshotMatch[]>(`/api/screenshots/${id}/matches`),
  findings: () => request<unknown[]>("/api/findings"),
  invites: (params: { q?: string; status?: string; sourceType?: string; tag?: string }) =>
    request<InviteLead[]>(`/api/invites${queryString(params)}`),
  invite: (id: string) => request<InviteLead>(`/api/invites/${id}`),
  updateInviteNotes: (id: string, notes: string) =>
    request<InviteLead>(`/api/invites/${id}/notes`, {
      method: "PATCH",
      body: JSON.stringify({ notes })
    }),
  checkInviteMock: (inviteUrlOrCode: string) =>
    request<{ inviteCode: string; status: string; confidence: number; message: string }>("/api/invites/check-mock", {
      method: "POST",
      body: JSON.stringify({ inviteUrlOrCode })
    }),
  checkInvite: (inviteUrlOrCode: string) =>
    request<InviteLead>("/api/invites/check", {
      method: "POST",
      body: JSON.stringify({ inviteUrlOrCode })
    }),
  checkInvitesBatch: (invites: string[]) =>
    request<InviteLead[]>("/api/invites/check-batch", {
      method: "POST",
      body: JSON.stringify({ invites })
    })
};
