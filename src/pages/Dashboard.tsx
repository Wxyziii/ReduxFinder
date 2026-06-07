import type { DashboardStats, DetailRecord } from "../types";
import { Badge } from "../components/Badge";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { DataTable } from "../components/DataTable";
import { StatCard } from "../components/StatCard";

interface DashboardProps {
  stats: DashboardStats;
  onOpenDetail: (item: DetailRecord) => void;
}

export function Dashboard({ stats, onOpenDetail }: DashboardProps) {
  return (
    <div className="page active">
      <div className="stats-shelf">
        {stats.cards.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>Intelligence Stream</div>
            <span className="mono">LIVE</span>
          </div>
          <DataTable
            data={stats.recentActivity}
            getKey={(item) => item.id}
            onRowClick={(item) => onOpenDetail({ ...item, type: "cluster_v4", protocol: "GRPC/3" })}
            columns={[
              { header: "Hash", render: (item) => <span className="mono">{item.hash}</span> },
              { header: "Node", render: (item) => item.node },
              { header: "Confidence", render: (item) => <ConfidenceBar value={item.confidence} /> },
              { header: "Status", render: (item) => <Badge status={item.status} /> }
            ]}
          />
        </div>

        <div className="card card-body">
          <div className="card-title">Protocol Distribution</div>
          {stats.distribution.map((stat) => (
            <div className="metric-row" key={stat.label}>
              <div className="metric-head">
                <span className="mono metric-name">{stat.label}</span>
                <span className="mono metric-value">{stat.value}%</span>
              </div>
              <div className="conf-bar">
                <div className="conf-fill dim" style={{ width: `${stat.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card card-body terminal-card">
          <div className="card-title">System Log</div>
          <div className="syslog-feed">
            {stats.syslog.map((line) => (
              <div key={line}>&gt; {line}</div>
            ))}
          </div>
        </div>

        <div className="card card-body">
          <div className="card-title">Telemetry</div>
          <div className="stat-lbl">Core Load</div>
          <ConfidenceBar value={stats.telemetry.coreLoad} />
          <div className="stat-lbl telemetry-label">Buffer Integrity</div>
          <ConfidenceBar value={stats.telemetry.bufferIntegrity} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>Active Peers</div>
          </div>
          <DataTable
            data={stats.activePeers}
            getKey={(peer) => peer.node}
            columns={[
              { header: "", render: () => <div className="status-dot active dot-small" /> },
              { header: "Address", render: (peer) => peer.ip },
              { header: "Node", render: (peer) => peer.node },
              { header: "Status", render: (peer) => <span className="mono peer-status">{peer.status}</span> }
            ]}
          />
        </div>
      </div>
    </div>
  );
}
