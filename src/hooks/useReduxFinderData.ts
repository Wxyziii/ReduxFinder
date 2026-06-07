import { useCallback, useEffect, useState } from "react";
import type { DashboardStats, GridResult, InviteLead } from "../types";
import { api } from "../services/api";

interface DataFilters {
  search: string;
  statusFilter: string;
  tagFilter: string;
}

export function useReduxFinderData({ search, statusFilter, tagFilter }: DataFilters) {
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [sources, setSources] = useState<GridResult[]>([]);
  const [invites, setInvites] = useState<InviteLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStaticData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [dashboardData, sourceData] = await Promise.all([api.dashboardStats(), api.sources()]);
      setDashboard(dashboardData);
      setSources(sourceData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Backend unavailable");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadInvites = useCallback(async () => {
    setError(null);
    try {
      const inviteData = await api.invites({ q: search, status: statusFilter, tag: tagFilter });
      setInvites(inviteData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Backend unavailable");
    }
  }, [search, statusFilter, tagFilter]);

  useEffect(() => {
    void loadStaticData();
  }, [loadStaticData]);

  useEffect(() => {
    void loadInvites();
  }, [loadInvites]);

  const saveInviteNotes = useCallback(async (id: string, notes: string) => {
    const updated = await api.updateInviteNotes(id, notes);
    setInvites((current) => current.map((invite) => (invite.id === updated.id ? updated : invite)));
    return updated;
  }, []);

  const checkInvite = useCallback(async (inviteUrlOrCode: string) => {
    const checked = await api.checkInvite(inviteUrlOrCode);
    await loadInvites();
    return checked;
  }, [loadInvites]);

  const checkInvitesBatch = useCallback(async (inviteUrlsOrCodes: string[]) => {
    const checked = await api.checkInvitesBatch(inviteUrlsOrCodes);
    await loadInvites();
    return checked;
  }, [loadInvites]);

  const runSearch = useCallback(async (query: string, tags: string[] = []) => {
    const result = await api.search(query, tags);
    await Promise.all([loadStaticData(), loadInvites()]);
    return result;
  }, [loadStaticData, loadInvites]);

  const recheckSource = useCallback(async (id: string) => {
    const result = await api.recheckSource(id);
    await Promise.all([loadStaticData(), loadInvites()]);
    return result;
  }, [loadStaticData, loadInvites]);

  const rankSource = useCallback(async (id: string) => {
    const result = await api.rankSource(id);
    await loadStaticData();
    return result;
  }, [loadStaticData]);

  const rankSourcesBatch = useCallback(async (sourceIds?: string[]) => {
    const result = await api.rankSourcesBatch(sourceIds);
    await loadStaticData();
    return result;
  }, [loadStaticData]);

  const reload = useCallback(async () => {
    await Promise.all([loadStaticData(), loadInvites()]);
  }, [loadStaticData, loadInvites]);

  return {
    dashboard,
    sources,
    invites,
    loading,
    error,
    reload,
    saveInviteNotes,
    checkInvite,
    checkInvitesBatch,
    runSearch,
    recheckSource,
    rankSource,
    rankSourcesBatch
  };
}
