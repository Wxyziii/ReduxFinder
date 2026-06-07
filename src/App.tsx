import { useEffect, useState } from "react";
import type { DetailRecord, PageId } from "./types";
import { Sidebar } from "./components/Sidebar";
import { SidePanel } from "./components/SidePanel";
import { Topbar } from "./components/Topbar";
import { Dashboard } from "./pages/Dashboard";
import { IntelligenceGrid } from "./pages/IntelligenceGrid";
import { InviteManager } from "./pages/InviteManager";
import { ScreenshotMatching } from "./pages/ScreenshotMatching";
import { Settings } from "./pages/Settings";
import { useReduxFinderData } from "./hooks/useReduxFinderData";
import { useDiscordAuth } from "./hooks/useDiscordAuth";

const pageTitles: Record<PageId, string> = {
  dashboard: "Overview",
  grid: "Intelligence Grid",
  invites: "Invite Manager",
  screenshots: "Screenshot Matching",
  settings: "Configuration"
};

function App() {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<DetailRecord | null>(null);
  const [tagFilter, setTagFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const discordAuth = useDiscordAuth();

  const {
    dashboard,
    sources,
    invites,
    loading,
    error,
    saveInviteNotes,
    checkInvite,
    checkInvitesBatch,
    runSearch,
    recheckSource,
    rankSource,
    rankSourcesBatch,
    reload
  } = useReduxFinderData({
    search,
    statusFilter,
    tagFilter
  });

  useEffect(() => {
    void reload();
  }, [discordAuth.auth.connected, discordAuth.auth.guildCount, reload]);

  async function handleSaveNotes(id: string, notes: string) {
    const updated = await saveInviteNotes(id, notes);
    setSelectedItem(updated);
    return updated;
  }

  return (
    <div className="app">
      <Sidebar activePage={activePage} discordConnected={discordAuth.auth.connected} onNavigate={setActivePage} />
      <div className="main-container">
        <Topbar
          title={pageTitles[activePage]}
          search={search}
          onSearchChange={setSearch}
          discordConnected={discordAuth.auth.connected}
          guildCount={discordAuth.auth.guildCount}
        />
        <main className="main-content">
          {loading ? <div className="status-banner">Loading local backend data...</div> : null}
          {error ? <div className="status-banner error">Backend error: {error}</div> : null}
          {activePage === "dashboard" && dashboard ? <Dashboard stats={dashboard} onOpenDetail={setSelectedItem} /> : null}
          {activePage === "grid" ? (
            <IntelligenceGrid
              items={sources}
              filter={search}
              tagFilter={tagFilter}
              onTagFilterChange={setTagFilter}
              onOpenDetail={setSelectedItem}
              onSearch={runSearch}
              onRecheckSource={recheckSource}
              onRankSource={rankSource}
              onRankSourcesBatch={rankSourcesBatch}
            />
          ) : null}
          {activePage === "invites" ? (
            <InviteManager
              items={invites}
              filter={search}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onOpenDetail={setSelectedItem}
              onCheckInvite={checkInvite}
              onCheckInvitesBatch={checkInvitesBatch}
            />
          ) : null}
          {activePage === "screenshots" ? <ScreenshotMatching /> : null}
          {activePage === "settings" ? (
            <Settings
              auth={discordAuth.auth}
              guilds={discordAuth.guilds}
              loading={discordAuth.loading}
              error={discordAuth.error}
              onConnect={discordAuth.connect}
              onDisconnect={discordAuth.disconnect}
              onRefresh={discordAuth.refresh}
            />
          ) : null}
        </main>
        <SidePanel item={selectedItem} onClose={() => setSelectedItem(null)} onSaveNotes={handleSaveNotes} />
      </div>
    </div>
  );
}

export default App;
