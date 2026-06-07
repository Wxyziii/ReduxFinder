import type { AuthStatus, UserGuild } from "../types";

interface SettingsProps {
  auth: AuthStatus;
  guilds: UserGuild[];
  loading: boolean;
  error: string | null;
  onConnect: () => void;
  onDisconnect: () => Promise<void>;
  onRefresh: () => Promise<void>;
}

export function Settings({ auth, guilds, loading, error, onConnect, onDisconnect, onRefresh }: SettingsProps) {
  return (
    <div className="page active">
      <div className="settings-grid">
        <div className="settings-tabs">
          <div className="nav-item active">General Settings</div>
          <div className="nav-item">Network Nodes</div>
          <div className="nav-item">Security & API</div>
          <div className="nav-item">Data Retention</div>
        </div>
        <div className="card card-body settings-card">
          <div className="setting-row">
            <div>
              <div className="setting-title">Discord OAuth2</div>
              <div className="setting-desc">
                {auth.connected
                  ? `${auth.user?.globalName ?? auth.user?.username} connected with ${auth.guildCount} authorized guilds.`
                  : "Connect with official Discord OAuth2 identify and guilds scopes."}
              </div>
              {error ? <div className="setting-error">{error}</div> : null}
            </div>
            <div className="oauth-actions">
              {auth.connected ? (
                <button className="btn btn-ghost" type="button" onClick={() => void onDisconnect()}>
                  Disconnect
                </button>
              ) : (
                <button className="btn btn-primary" type="button" onClick={onConnect} disabled={loading}>
                  Connect Discord
                </button>
              )}
              <button className="btn btn-ghost" type="button" onClick={() => void onRefresh()}>
                Refresh
              </button>
            </div>
          </div>

          {auth.connected ? (
            <div className="guild-list">
              <div className="nav-label">Authorized Guilds</div>
              {guilds.slice(0, 8).map((guild) => (
                <div className="guild-row" key={guild.guildId}>
                  <span>{guild.name}</span>
                  <span className="mono">{guild.guildId}</span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="setting-row bordered">
            <div>
              <div className="setting-title">Automated Discovery Engine</div>
              <div className="setting-desc">Mock local setting for the converted UI.</div>
            </div>
            <button type="button" className="toggle on" aria-label="Toggle discovery engine">
              <div className="toggle-knob" />
            </button>
          </div>

          <div className="threshold-block">
            <div className="threshold-head">
              <div className="setting-title">Minimum Confidence Threshold</div>
              <div className="mono threshold-value">85%</div>
            </div>
            <div className="slider-track">
              <div className="slider-fill" />
              <div className="slider-knob" />
            </div>
            <div className="slider-labels">
              <span>0% (Aggressive)</span>
              <span>100% (Strict)</span>
            </div>
          </div>

          <div className="setting-row bordered">
            <div>
              <div className="setting-title">Secure Node Tunneling</div>
              <div className="setting-desc">Mock setting. No network behavior exists yet.</div>
            </div>
            <button type="button" className="toggle" aria-label="Toggle secure node tunneling">
              <div className="toggle-knob" />
            </button>
          </div>

          <div className="settings-actions">
            <button className="btn btn-primary" type="button">
              Save Changes
            </button>
            <button className="btn btn-ghost" type="button">
              Revert to Defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
