import { useState } from "react";
import type { DetailRecord, InviteLead } from "../types";
import { Badge } from "../components/Badge";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { DataTable } from "../components/DataTable";

interface InviteManagerProps {
  items: InviteLead[];
  filter: string;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onOpenDetail: (item: DetailRecord) => void;
  onCheckInvite: (inviteUrlOrCode: string) => Promise<InviteLead>;
  onCheckInvitesBatch: (inviteUrlsOrCodes: string[]) => Promise<InviteLead[]>;
}

export function InviteManager({
  items,
  filter,
  statusFilter,
  onStatusFilterChange,
  onOpenDetail,
  onCheckInvite,
  onCheckInvitesBatch
}: InviteManagerProps) {
  const [manualInvite, setManualInvite] = useState("");
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const normalized = filter.toLowerCase();
  const visible = items.filter((item) => {
    const textMatch = [item.id, item.inviteToken, item.hash, item.node].join(" ").toLowerCase().includes(normalized);
    const statusMatch = statusFilter === "all" || item.status === statusFilter;
    return textMatch && statusMatch;
  });

  async function runCheck(inviteUrlOrCode: string) {
    if (!inviteUrlOrCode.trim()) return;
    setChecking(true);
    setMessage(null);
    try {
      const checked = await onCheckInvite(inviteUrlOrCode);
      setManualInvite("");
      setMessage(`${checked.inviteToken} -> ${checked.status}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Invite check failed");
    } finally {
      setChecking(false);
    }
  }

  async function runBulkCheck() {
    setChecking(true);
    setMessage(null);
    try {
      const checked = await onCheckInvitesBatch(visible.map((item) => item.inviteUrl ?? item.inviteToken));
      setMessage(`Checked ${checked.length} invites`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bulk check failed");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="page active">
      <div className="toolbar">
        <div className="invite-checker">
          <input
            value={manualInvite}
            onChange={(event) => setManualInvite(event.target.value)}
            placeholder="discord.gg/code or invite code"
          />
          <button className="btn btn-primary" type="button" disabled={checking} onClick={() => void runCheck(manualInvite)}>
            Check
          </button>
          <button className="btn btn-ghost" type="button" disabled={checking || visible.length === 0} onClick={() => void runBulkCheck()}>
            Bulk Recheck
          </button>
        </div>
        <select value={statusFilter} onChange={(event) => onStatusFilterChange(event.target.value)}>
          <option value="all">All Statuses</option>
          <option value="valid">Valid</option>
          <option value="expired">Expired</option>
          <option value="joined">Joined</option>
        </select>
        <div className="mono">{visible.length} candidates</div>
      </div>
      {message ? <div className="status-banner">{message}</div> : null}
      <div className="card">
        <DataTable
          data={visible}
          getKey={(item) => item.id}
          onRowClick={onOpenDetail}
          columns={[
            { header: "Invite Token", render: (item) => <span className="mono">{item.inviteToken}</span> },
            { header: "Current Status", render: (item) => <Badge status={item.status} /> },
            { header: "Confidence", render: (item) => <ConfidenceBar value={item.confidence} /> },
            { header: "Node Context", render: (item) => item.node },
            {
              header: "Interaction",
              render: (item) => (
                <button
                  className="btn btn-primary mini-btn"
                  type="button"
                  disabled={checking}
                  onClick={(event) => {
                    event.stopPropagation();
                    void runCheck(item.inviteUrl ?? item.inviteToken);
                  }}
                >
                  Recheck
                </button>
              )
            }
          ]}
        />
      </div>
    </div>
  );
}
