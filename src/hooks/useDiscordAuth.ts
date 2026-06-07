import { useCallback, useEffect, useState } from "react";
import type { AuthStatus, UserGuild } from "../types";
import { api } from "../services/api";

const disconnected: AuthStatus = { connected: false, user: null, guildCount: 0 };

export function useDiscordAuth() {
  const [auth, setAuth] = useState<AuthStatus>(disconnected);
  const [guilds, setGuilds] = useState<UserGuild[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const status = await api.authMe();
      setAuth(status);
      setGuilds(status.connected ? await api.discordGuilds() : []);
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : "Unable to load Discord auth status");
      setAuth(disconnected);
      setGuilds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function connect() {
    window.open(api.discordLoginUrl(), "_blank", "noopener,noreferrer");
  }

  async function disconnect() {
    setError(null);
    await api.logout();
    await refresh();
  }

  return { auth, guilds, loading, error, connect, disconnect, refresh };
}
