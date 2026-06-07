import { useEffect, useState } from "react";
import type { DetailRecord } from "../types";
import { ConfidenceBar } from "./ConfidenceBar";

interface SidePanelProps {
  item: DetailRecord | null;
  onClose: () => void;
  onSaveNotes?: (id: string, notes: string) => Promise<DetailRecord | null>;
}

export function SidePanel({ item, onClose, onSaveNotes }: SidePanelProps) {
  const [notes, setNotes] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    setNotes(item?.notes ?? "");
    setSaveState("idle");
  }, [item]);

  async function saveNotes() {
    if (!item || !onSaveNotes || item.type !== "invite_candidate") return;
    setSaveState("saving");
    try {
      await onSaveNotes(item.id, notes);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  return (
    <aside className={`side-panel ${item ? "open" : ""}`}>
      <div className="panel-head">
        <div className="nav-label">Intelligence Detail</div>
        <button className="icon-btn" onClick={onClose} type="button" aria-label="Close detail panel">
          x
        </button>
      </div>
      {item ? (
        <>
          <div className="detail-id">{item.id}</div>
          <div className="mono detail-hash">{item.hash}</div>
          <div className="panel-stack">
            <div className="card card-body panel-card">
              <div className="stat-lbl panel-label">MATCH CONFIDENCE</div>
              <ConfidenceBar value={item.confidence} />
            </div>
            {"aiReason" in item && item.aiReason ? (
              <div className="card card-body panel-card">
                <div className="stat-lbl panel-label">WHY IT MATCHED</div>
                <div className="detail-note">{item.aiReason}</div>
                {"aiManualReason" in item && item.aiManualReason ? <div className="detail-note muted">{item.aiManualReason}</div> : null}
              </div>
            ) : null}
            <div className="detail-grid">
              <div>
                <div className="stat-lbl">TIME STAMP</div>
                <div className="detail-value">{item.timestamp}</div>
              </div>
              <div>
                <div className="stat-lbl">ORIGIN NODE</div>
                <div className="detail-value">{item.node}</div>
              </div>
            </div>
            <div className="card card-body raw-card">
              <div className="raw-title">// RAW SOURCE DATA</div>
              <pre>{JSON.stringify({ id: item.id, type: item.type, protocol: item.protocol, guildId: item.guildId, secure: true }, null, 2)}</pre>
            </div>
            {item.status === "duplicate" && item.duplicateReason ? (
              <div className="status-banner">{item.duplicateReason}</div>
            ) : null}
            <textarea
              className="notes-area"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              onBlur={() => void saveNotes()}
              placeholder="Local notes..."
            />
            {item.type === "invite_candidate" ? <div className="mono save-state">{saveState}</div> : null}
            <button className="btn btn-primary full-btn" type="button">
              Initiate Deep Scan
            </button>
          </div>
        </>
      ) : null}
    </aside>
  );
}
