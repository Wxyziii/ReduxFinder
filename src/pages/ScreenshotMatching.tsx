import { api } from "../services/api";
import { useScreenshots } from "../hooks/useScreenshots";

export function ScreenshotMatching() {
  const { screenshots, selectedId, selected, matches, loading, message, setSelectedId, upload, analyze } = useScreenshots();
  const tags = selected?.tagsJson ? (JSON.parse(selected.tagsJson) as string[]) : [];

  return (
    <div className="page active">
      <div className="screenshot-layout">
        <div className="card card-body">
          <div className="card-title">Screenshot Matching</div>
          <label className="upload-box">
            <input
              type="file"
              accept="image/*"
              disabled={loading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
            <span>Upload GTA V screenshot</span>
          </label>
          {message ? <div className="status-banner">{message}</div> : null}
          <div className="screenshot-list">
            {screenshots.map((screenshot) => (
              <button
                type="button"
                key={screenshot.id}
                className={`screenshot-row ${selectedId === screenshot.id ? "active" : ""}`}
                onClick={() => setSelectedId(screenshot.id)}
              >
                <span>{screenshot.originalName}</span>
                <span className="mono">{new Date(screenshot.createdAt).toLocaleDateString()}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card card-body">
          {selected ? (
            <>
              <img className="screenshot-preview" src={api.screenshotFileUrl(selected.id)} alt={selected.originalName} />
              <div className="screenshot-actions">
                <button className="btn btn-primary" type="button" disabled={loading} onClick={() => void analyze(selected.id)}>
                  Analyze
                </button>
                <div className="mono">{selected.originalName}</div>
              </div>
              <div className="tag-strip">
                {tags.map((tag) => (
                  <span className="badge badge-valid" key={tag}>{tag}</span>
                ))}
              </div>
              <div className="detail-note">{selected.visualDescription}</div>
            </>
          ) : (
            <div className="status-banner">No screenshot selected.</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>Ranked Matches</div>
            <span className="mono">{matches.length} candidates</span>
          </div>
          <table>
            <thead>
              <tr><th>Finding</th><th>Score</th><th>Reason</th></tr>
            </thead>
            <tbody>
              {matches.length === 0 ? (
                <tr><td colSpan={3} className="empty-cell">No matches yet</td></tr>
              ) : matches.map((match) => (
                <tr key={match.id}>
                  <td>{match.finding?.possibleModName ?? match.findingId ?? "Finding"}</td>
                  <td className="mono">{match.score}%</td>
                  <td>{match.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
