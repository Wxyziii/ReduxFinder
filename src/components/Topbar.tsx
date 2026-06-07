interface TopbarProps {
  title: string;
  search: string;
  onSearchChange: (value: string) => void;
  discordConnected: boolean;
  guildCount: number;
}

export function Topbar({ title, search, onSearchChange, discordConnected, guildCount }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="page-title">{title}</div>
      <div className="spacer" />
      <div className="topbar-discord">
        <div className={`status-dot ${discordConnected ? "active" : ""}`} />
        <span>{discordConnected ? `${guildCount} guilds` : "Discord offline"}</span>
      </div>
      <div className="topbar-search">
        <input
          type="text"
          placeholder="Jump to object..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <button className="btn btn-primary" type="button">
        Sync All Nodes
      </button>
    </header>
  );
}
