import type { PageId } from "../types";

interface SidebarProps {
  activePage: PageId;
  discordConnected: boolean;
  onNavigate: (page: PageId) => void;
}

const navItems: Array<{ id: PageId; label: string; group: "Analysis" | "System"; icon: string }> = [
  { id: "dashboard", label: "Overview", group: "Analysis", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { id: "grid", label: "Intelligence Grid", group: "Analysis", icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" },
  { id: "invites", label: "Invite Manager", group: "Analysis", icon: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" },
  { id: "screenshots", label: "Screenshot Matching", group: "Analysis", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-16 6h16a2 2 0 002-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { id: "settings", label: "Configuration", group: "System", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" }
];

export function Sidebar({ activePage, discordConnected, onNavigate }: SidebarProps) {
  const groups = ["Analysis", "System"] as const;

  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-mark" />
        <div className="logo-text">Redux Finder</div>
      </div>

      {groups.map((group) => (
        <nav className="nav-group" key={group}>
          <div className="nav-label">{group}</div>
          {navItems
            .filter((item) => item.group === group)
            .map((item) => (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
                onClick={() => onNavigate(item.id)}
                type="button"
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
        </nav>
      ))}

      <div className="sidebar-status">
        <div className={`status-dot ${discordConnected ? "active" : ""}`} />
        <div>{discordConnected ? "DISCORD CONNECTED" : "DISCORD OFFLINE"}</div>
      </div>
    </aside>
  );
}
