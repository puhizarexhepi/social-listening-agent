// components/RecentSearches.js
// Shows the last few searches (saved only in this browser's localStorage).

import { timeAgo } from "@/lib/format";

export default function RecentSearches({ searches, onSelect, onClear }) {
  if (searches.length === 0) return null;

  return (
    <div className="card">
      <div className="card-title-row">
        <h2 className="card-title">Recent searches</h2>
        <button type="button" className="link-button" onClick={onClear}>
          Clear
        </button>
      </div>
      <ul className="recent-list">
        {searches.map((s) => (
          <li key={s.at}>
            <button type="button" className="recent-item" onClick={() => onSelect(s)}>
              <span className="recent-keywords">{s.keywords}</span>
              <span className="recent-meta">
                {s.source === "demo" ? "Demo" : "Mastodon"} · {s.count} results · {timeAgo(s.at)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
