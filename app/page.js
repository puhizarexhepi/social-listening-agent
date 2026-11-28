// app/page.js
// ---------------------------------------------------------------
// The dashboard: the only page of the app.
// "use client" means this component runs in the browser, so it can
// use state (useState), effects (useEffect) and handle clicks.
//
// Data flow:
//   SearchPanel --(keywords, source)--> handleSearch() --POST /api/search--> posts
//   ResultCard  --(Analyze button)----> analyzePost()  --POST /api/analyze--> analysis
//   MessageReview edits/approves the draft (stored in `reviews` state)
// ---------------------------------------------------------------

"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import SearchPanel from "@/components/SearchPanel";
import RecentSearches from "@/components/RecentSearches";
import SafetyNotice from "@/components/SafetyNotice";
import ResultCard from "@/components/ResultCard";

const RECENT_KEY = "sla-recent-searches";

// Tabs used to filter the results by the AI's recommendation
const FILTERS = [
  { id: "all", label: "All" },
  { id: "reach_out", label: "Good fit" },
  { id: "reply_gently", label: "Supportive only" },
  { id: "do_not_contact", label: "Do not contact" },
  { id: "pending", label: "Not analyzed" },
];

export default function Dashboard() {
  // ----- Search form -----
  const [keywords, setKeywords] = useState("");
  const [source, setSource] = useState("demo");

  // ----- Search results -----
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastSearch, setLastSearch] = useState(null); // { keywords, source } or null

  // ----- Analysis + human review, stored by post id -----
  const [analyses, setAnalyses] = useState({}); // { [postId]: { status, analysis, mode, notice } }
  const [reviews, setReviews] = useState({}); // { [postId]: { message, approved } }

  // ----- Other UI state -----
  const [filter, setFilter] = useState("all");
  const [recentSearches, setRecentSearches] = useState([]);
  const [aiEnabled, setAiEnabled] = useState(null); // null = still checking

  // On first load: read recent searches from localStorage and check AI status.
  useEffect(() => {
    try {
      setRecentSearches(JSON.parse(localStorage.getItem(RECENT_KEY)) || []);
    } catch {
      setRecentSearches([]);
    }
    fetch("/api/analyze")
      .then((res) => res.json())
      .then((data) => setAiEnabled(data.aiEnabled))
      .catch(() => setAiEnabled(false));
  }, []);

  function saveRecentSearch(entry) {
    const updated = [entry, ...recentSearches.filter((s) => s.keywords !== entry.keywords || s.source !== entry.source)].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  }

  function clearRecentSearches() {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_KEY);
  }

  // ----- 1. Search -----
  async function handleSearch(searchKeywords = keywords, searchSource = source) {
    setLoading(true);
    setError("");
    setPosts([]);
    setAnalyses({});
    setReviews({});
    setFilter("all");

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords: searchKeywords, source: searchSource }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");

      setPosts(data.posts);
      setLastSearch({ keywords: searchKeywords, source: searchSource });
      saveRecentSearch({
        keywords: searchKeywords,
        source: searchSource,
        count: data.posts.length,
        at: new Date().toISOString(),
      });
    } catch (err) {
      setError(err.message);
      setLastSearch(null);
    } finally {
      setLoading(false);
    }
  }

  function runRecentSearch(entry) {
    setKeywords(entry.keywords);
    setSource(entry.source);
    handleSearch(entry.keywords, entry.source);
  }

  // ----- 2. Analyze one post -----
  async function analyzePost(post) {
    setAnalyses((prev) => ({ ...prev, [post.id]: { status: "loading" } }));

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      setAnalyses((prev) => ({
        ...prev,
        [post.id]: { status: "done", analysis: data.analysis, mode: data.mode, notice: data.notice },
      }));
      // Put the suggested message into the review box, NOT approved yet.
      setReviews((prev) => ({
        ...prev,
        [post.id]: { message: data.analysis.suggestedMessage, approved: false },
      }));
    } catch (err) {
      // Remove the loading state so the user can try again
      setAnalyses((prev) => {
        const copy = { ...prev };
        delete copy[post.id];
        return copy;
      });
      setError(`Could not analyze a post: ${err.message}`);
    }
  }

  // Analyze every post that has not been analyzed yet, 3 at a time.
  async function analyzeAll() {
    const pending = posts.filter((post) => !analyses[post.id]);
    for (let i = 0; i < pending.length; i += 3) {
      await Promise.all(pending.slice(i, i + 3).map(analyzePost));
    }
  }

  // ----- 3. Filter + stats -----
  const visiblePosts = posts.filter((post) => {
    const state = analyses[post.id];
    if (filter === "all") return true;
    if (filter === "pending") return !state || state.status !== "done";
    return state?.status === "done" && state.analysis.recommendation === filter;
  });

  const doneAnalyses = Object.values(analyses).filter((a) => a.status === "done");
  const stats = {
    found: posts.length,
    analyzed: doneAnalyses.length,
    goodFit: doneAnalyses.filter((a) => a.analysis.recommendation === "reach_out").length,
    approved: Object.values(reviews).filter((r) => r.approved).length,
  };
  const anyLoading = Object.values(analyses).some((a) => a.status === "loading");

  return (
    <>
      <Header aiEnabled={aiEnabled} />

      <main className="container">
        <section className="intro">
          <h1>Find life moments worth a genuine conversation</h1>
          <p>
            Search public posts about life events such as a new baby, a new home or a new business. The assistant
            explains the context, flags sensitive situations and drafts a thoughtful reply.{" "}
            <strong>You review and approve every message. Nothing is ever sent automatically.</strong>
          </p>
        </section>

        <div className="layout">
          {/* ---------- Left column ---------- */}
          <aside className="sidebar">
            <SearchPanel
              keywords={keywords}
              setKeywords={setKeywords}
              source={source}
              setSource={setSource}
              onSearch={() => handleSearch()}
              loading={loading}
            />
            <RecentSearches searches={recentSearches} onSelect={runRecentSearch} onClear={clearRecentSearches} />
            <SafetyNotice />
          </aside>

          {/* ---------- Right column ---------- */}
          <section className="results">
            <div className="stats">
              <Stat label="Posts found" value={stats.found} />
              <Stat label="Analyzed" value={stats.analyzed} />
              <Stat label="Good fit" value={stats.goodFit} />
              <Stat label="Approved by you" value={stats.approved} />
            </div>

            {lastSearch?.source === "demo" && posts.length > 0 && (
              <div className="alert alert-amber">
                <strong>Demo mode:</strong> these posts are simulated examples written for this demo. They are not
                real people or real posts.
              </div>
            )}
            {lastSearch?.source === "mastodon" && posts.length > 0 && (
              <div className="alert alert-blue">
                <strong>Live data:</strong> real public posts from Mastodon&apos;s official API. Treat them with care
                and only reply after reviewing.
              </div>
            )}

            {error && (
              <div className="alert alert-red" role="alert">
                {error}
                <button type="button" className="link-button" onClick={() => setError("")}>
                  Dismiss
                </button>
              </div>
            )}

            {/* Loading skeletons */}
            {loading && (
              <div className="result-list">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="card skeleton">
                    <div className="skeleton-line short" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line medium" />
                  </div>
                ))}
              </div>
            )}

            {/* Before the first search */}
            {!loading && !lastSearch && !error && <EmptyStart />}

            {/* Search returned nothing */}
            {!loading && lastSearch && posts.length === 0 && (
              <div className="card empty">
                <h3>No posts found</h3>
                <p>
                  Nothing matched <strong>{lastSearch.keywords}</strong>. Try a broader hashtag such as #newbaby or
                  #newhome
                  {lastSearch.source === "mastodon" ? ", or switch to Demo data." : ", or use the quick-add buttons."}
                </p>
              </div>
            )}

            {/* Results */}
            {!loading && posts.length > 0 && (
              <>
                <div className="toolbar">
                  <div className="tabs" role="tablist">
                    {FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        role="tab"
                        aria-selected={filter === f.id}
                        className={`tab ${filter === f.id ? "active" : ""}`}
                        onClick={() => setFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={analyzeAll}
                    disabled={anyLoading || stats.analyzed === posts.length}
                  >
                    {anyLoading ? "Analyzing…" : "Analyze all"}
                  </button>
                </div>

                <div className="result-list">
                  {visiblePosts.map((post) => (
                    <ResultCard
                      key={post.id}
                      post={post}
                      analysisState={analyses[post.id]}
                      onAnalyze={() => analyzePost(post)}
                      review={reviews[post.id] || { message: "", approved: false }}
                      onReviewChange={(review) => setReviews((prev) => ({ ...prev, [post.id]: review }))}
                    />
                  ))}
                  {visiblePosts.length === 0 && (
                    <div className="card empty">
                      <p>No posts in this category yet.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      <footer className="footer">
        Social Listening Agent · Drafts only. Every message is reviewed and sent manually by a person.
      </footer>
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function EmptyStart() {
  const steps = [
    { title: "Search", text: "Enter hashtags or pick a life event, then choose Demo or live Mastodon data." },
    { title: "Analyze", text: "The assistant reads the context, judges sensitivity and drafts a reply." },
    { title: "Review & copy", text: "You edit and approve the draft, then reply yourself on the platform." },
  ];
  return (
    <div className="card empty-start">
      <h3>Start with a search</h3>
      <p className="hint">Tip: click “+ New baby” and “+ Buying a house”, keep Demo data selected, and search.</p>
      <ol className="steps">
        {steps.map((step, i) => (
          <li key={step.title}>
            <span className="step-number">{i + 1}</span>
            <div>
              <div className="step-title">{step.title}</div>
              <div className="step-text">{step.text}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
