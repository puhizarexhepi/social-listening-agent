// components/SearchPanel.js
// The search form: keywords input, life-event quick-add chips and data source.

import { LIFE_EVENTS } from "@/lib/lifeEvents";

const SOURCES = [
  {
    id: "demo",
    title: "Demo data",
    description: "Simulated posts written for this demo. Works offline.",
  },
  {
    id: "mastodon",
    title: "Mastodon (live)",
    description: "Real public posts via Mastodon's official hashtag API.",
  },
];

export default function SearchPanel({ keywords, setKeywords, source, setSource, onSearch, loading }) {
  // Clicking a life event adds its hashtags to the input (if not already there)
  function addEventHashtags(event) {
    const current = keywords.toLowerCase();
    const missing = event.hashtags.filter((tag) => !current.includes("#" + tag));
    if (missing.length === 0) return;
    const addition = missing.map((tag) => "#" + tag).join(", ");
    setKeywords(keywords.trim() ? `${keywords.trim()}, ${addition}` : addition);
  }

  function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    onSearch();
  }

  return (
    <form className="card search-card" onSubmit={handleSubmit}>
      <h2 className="card-title">Find conversations</h2>

      <label className="field-label" htmlFor="keywords">
        Keywords or hashtags
      </label>
      <textarea
        id="keywords"
        className="input"
        rows={3}
        placeholder="e.g. #newbaby, #firsthome, just married"
        value={keywords}
        onChange={(e) => setKeywords(e.target.value)}
      />
      <p className="hint">Separate terms with commas. Hashtags work best for live search.</p>

      <div className="field-label">Quick add by life event</div>
      <div className="chips">
        {LIFE_EVENTS.map((event) => (
          <button
            type="button"
            key={event.id}
            className={`chip chip-${event.sensitivity}`}
            onClick={() => addEventHashtags(event)}
            title={`Adds ${event.hashtags.map((t) => "#" + t).join(" ")}`}
          >
            + {event.label}
          </button>
        ))}
      </div>

      <div className="field-label">Data source</div>
      <div className="sources">
        {SOURCES.map((s) => (
          <label key={s.id} className={`source-option ${source === s.id ? "selected" : ""}`}>
            <input
              type="radio"
              name="source"
              value={s.id}
              checked={source === s.id}
              onChange={() => setSource(s.id)}
            />
            <span>
              <span className="source-title">{s.title}</span>
              <span className="source-desc">{s.description}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="search-actions">
        <button type="submit" className="btn btn-primary btn-block" disabled={loading || !keywords.trim()}>
          {loading ? "Searching…" : "Search public posts"}
        </button>
        {keywords && (
          <button type="button" className="btn btn-ghost" onClick={() => setKeywords("")}>
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
