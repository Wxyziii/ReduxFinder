import { useState } from "react";
import type { DetailRecord, GridResult } from "../types";
import { Badge } from "../components/Badge";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { DataTable } from "../components/DataTable";

interface IntelligenceGridProps {
  items: GridResult[];
  filter: string;
  tagFilter: string;
  onTagFilterChange: (value: string) => void;
  onOpenDetail: (item: DetailRecord) => void;
  onSearch: (query: string, tags?: string[]) => Promise<{ message: string; sourceCount: number; inviteCount: number }>;
  onRecheckSource: (id: string) => Promise<{ sourceId: string; inviteCount: number; message: string }>;
  onRankSource: (id: string) => Promise<{ sourceId: string; confidence: number; reason: string }>;
  onRankSourcesBatch: (sourceIds?: string[]) => Promise<Array<{ sourceId: string; confidence: number; reason: string }>>;
}

export function IntelligenceGrid({
  items,
  filter,
  tagFilter,
  onTagFilterChange,
  onOpenDetail,
  onSearch,
  onRecheckSource,
  onRankSource,
  onRankSourcesBatch
}: IntelligenceGridProps) {
  const [query, setQuery] = useState("RAGE:MP redux discord");
  const [sourceTypeFilter, setSourceTypeFilter] = useState("all");
  const [inviteStatusFilter, setInviteStatusFilter] = useState("all");
  const [confidenceFilter, setConfidenceFilter] = useState("all");
  const [aiFilter, setAiFilter] = useState("all");
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const normalized = filter.toLowerCase();
  const visible = items.filter((item) => {
    const textMatch = [item.id, item.hash, item.node, item.sourceType, item.tags.join(" ")]
      .join(" ")
      .toLowerCase()
      .includes(normalized);
    const tagMatch = tagFilter === "all" || item.tags.includes(tagFilter);
    const sourceTypeMatch = sourceTypeFilter === "all" || item.sourceType === sourceTypeFilter;
    const inviteStatusMatch = inviteStatusFilter === "all" || item.inviteStatus === inviteStatusFilter;
    const confidenceMatch =
      confidenceFilter === "all" ||
      (confidenceFilter === "high" && item.confidence >= 80) ||
      (confidenceFilter === "medium" && item.confidence >= 60 && item.confidence < 80) ||
      (confidenceFilter === "manual" && item.confidence < 60);
    const aiText = [item.aiPlatform, item.aiContentType, ...(item.aiTags ?? []), item.aiManualReason].join(" ").toLowerCase();
    const aiMatch =
      aiFilter === "all" ||
      (aiFilter === "high-confidence" && (item.aiConfidence ?? item.confidence) >= 80) ||
      (aiFilter === "manual-check-needed" && Boolean(item.aiManualReason)) ||
      aiText.includes(aiFilter.toLowerCase());
    return textMatch && tagMatch && sourceTypeMatch && inviteStatusMatch && confidenceMatch && aiMatch;
  });

  async function runSearch() {
    if (!query.trim()) return;
    setSearching(true);
    setMessage(null);
    try {
      const result = await onSearch(query, tagFilter === "all" ? [] : [tagFilter]);
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Search failed");
    } finally {
      setSearching(false);
    }
  }

  async function recheck(id: string) {
    setSearching(true);
    setMessage(null);
    try {
      const result = await onRecheckSource(id);
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Source recheck failed");
    } finally {
      setSearching(false);
    }
  }

  async function rank(id: string) {
    setSearching(true);
    setMessage(null);
    try {
      const result = await onRankSource(id);
      setMessage(`AI ranked ${result.sourceId}: ${result.confidence}%`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI ranking failed");
    } finally {
      setSearching(false);
    }
  }

  async function rankVisible() {
    setSearching(true);
    setMessage(null);
    try {
      const result = await onRankSourcesBatch(visible.map((item) => item.id));
      setMessage(`AI ranked ${result.length} sources`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI batch ranking failed");
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="page active">
      <div className="toolbar">
        <div className="search-runner">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search public web..." />
          <button className="btn btn-primary" type="button" disabled={searching} onClick={() => void runSearch()}>
            Search
          </button>
          <button className="btn btn-ghost" type="button" disabled={searching || visible.length === 0} onClick={() => void rankVisible()}>
            AI Rank
          </button>
        </div>
        <select value={tagFilter} onChange={(event) => onTagFilterChange(event.target.value)}>
          <option value="all">All Tags</option>
          <option value="redux">Redux</option>
          <option value="reshade">ReShade</option>
          <option value="visualsettings">visualsettings.dat</option>
          <option value="timecycle">timecycle</option>
          <option value="tracers">tracers</option>
        </select>
        <select value={sourceTypeFilter} onChange={(event) => setSourceTypeFilter(event.target.value)}>
          <option value="all">All Sources</option>
          <option value="serpapi">SerpAPI</option>
          <option value="youtube">YouTube</option>
          <option value="public-web">Public Web</option>
        </select>
        <select value={inviteStatusFilter} onChange={(event) => setInviteStatusFilter(event.target.value)}>
          <option value="all">All Invite States</option>
          <option value="valid">Valid</option>
          <option value="joined">Joined</option>
          <option value="duplicate">Duplicate</option>
          <option value="manual-check-needed">Manual Check</option>
          <option value="unknown">Unknown</option>
        </select>
        <select value={confidenceFilter} onChange={(event) => setConfidenceFilter(event.target.value)}>
          <option value="all">All Confidence</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="manual">Manual</option>
        </select>
        <select value={aiFilter} onChange={(event) => setAiFilter(event.target.value)}>
          <option value="all">All AI</option>
          <option value="high-confidence">High Confidence</option>
          <option value="RAGE:MP">RAGE:MP</option>
          <option value="alt:V">alt:V</option>
          <option value="ReShade">ReShade</option>
          <option value="Redux">Redux</option>
          <option value="tracers">tracers</option>
          <option value="manual-check-needed">Manual Check</option>
        </select>
        <div className="mono">{visible.length} visible</div>
      </div>
      {message ? <div className="status-banner">{message}</div> : null}
      <div className="card">
        <DataTable
          data={visible}
          getKey={(item) => item.id}
          onRowClick={onOpenDetail}
          columns={[
            { header: "Object", render: (item) => item.title ?? item.id },
            { header: "Hash", render: (item) => <span className="mono">{item.hash}</span> },
            { header: "Source", render: (item) => <span className="badge badge-valid">{item.sourceType}</span> },
            { header: "Age", render: (item) => item.age },
            { header: "AI", render: (item) => <ConfidenceBar value={item.aiConfidence ?? item.confidence} /> },
            { header: "Tags", render: (item) => <span className="mono">{item.tags.join(", ")}</span> },
            { header: "Invite", render: (item) => <Badge status={item.inviteStatus ?? "manual-check-needed"} /> },
            {
              header: "Action",
              render: (item) => (
                <div className="row-actions">
                  <button
                    className="btn btn-primary mini-btn"
                    type="button"
                    disabled={searching}
                    onClick={(event) => {
                      event.stopPropagation();
                      void rank(item.id);
                    }}
                  >
                    Re-rank
                  </button>
                  <button
                    className="btn btn-ghost mini-btn"
                    type="button"
                    disabled={searching}
                    onClick={(event) => {
                      event.stopPropagation();
                      void recheck(item.id);
                    }}
                  >
                    Recheck
                  </button>
                </div>
              )
            }
          ]}
        />
      </div>
    </div>
  );
}
