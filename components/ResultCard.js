// components/ResultCard.js
// One search result: the post, why it was found, the AI analysis
// and (when appropriate) the suggested message for human review.

"use client";

import { timeAgo, RECOMMENDATIONS } from "@/lib/format";
import MessageReview from "./MessageReview";

export default function ResultCard({ post, analysisState, onAnalyze, review, onReviewChange }) {
  const status = analysisState?.status; // undefined | "loading" | "done"
  const analysis = analysisState?.analysis;
  const recommendation = analysis ? RECOMMENDATIONS[analysis.recommendation] : null;

  return (
    <article className="card result-card">
      {/* ---------- Post header ---------- */}
      <div className="result-header">
        <div className="result-meta">
          {post.isDemo ? (
            <span className="badge badge-amber" title="This post is simulated and not a real person">
              DEMO · simulated
            </span>
          ) : (
            <span className="badge badge-blue">{post.platform}</span>
          )}
          <span className="result-author">{post.author}</span>
          <span className="dot">·</span>
          <time dateTime={post.date} title={new Date(post.date).toLocaleString()}>
            {timeAgo(post.date)}
          </time>
        </div>
        {post.detectedEvent ? (
          <span className={`chip chip-static chip-${post.detectedEvent.sensitivity}`}>{post.detectedEvent.label}</span>
        ) : (
          <span className="chip chip-static">Unclassified</span>
        )}
      </div>

      {/* ---------- Post text ---------- */}
      <p className="result-text">{post.text}</p>

      <p className="match-reason">
        <span className="section-label">Why it showed up</span> {post.matchReason}
      </p>

      <div className="result-links">
        {post.url ? (
          <a href={post.url} target="_blank" rel="noopener noreferrer" className="link">
            View public post ↗
          </a>
        ) : (
          <span className="hint">Demo post: no public link</span>
        )}
      </div>

      {/* ---------- Analysis ---------- */}
      {!status && (
        <button type="button" className="btn btn-secondary" onClick={onAnalyze}>
          Analyze &amp; draft message
        </button>
      )}

      {status === "loading" && (
        <div className="analysis analysis-loading">
          <span className="spinner" aria-hidden="true" /> Analyzing context…
        </div>
      )}

      {status === "done" && analysis && (
        <div className="analysis">
          <div className={`recommendation recommendation-${recommendation.tone}`}>
            <div className="recommendation-title">{recommendation.label}</div>
            <div className="recommendation-reason">{analysis.recommendationReason}</div>
          </div>

          <dl className="analysis-grid">
            <div>
              <dt>Life event</dt>
              <dd>{analysis.lifeEventLabel}</dd>
            </div>
            <div>
              <dt>Sensitivity</dt>
              <dd>
                <span className={`sensitivity sensitivity-${analysis.sensitivity}`}>{analysis.sensitivity}</span>
              </dd>
            </div>
            <div className="analysis-wide">
              <dt>Context</dt>
              <dd>{analysis.context}</dd>
            </div>
            <div className="analysis-wide">
              <dt>Relevance</dt>
              <dd>{analysis.relevance}</dd>
            </div>
          </dl>

          <div className="analysis-source">
            {analysisState.mode === "ai" ? "Analyzed by AI (Claude)" : "Rule-based template (add an AI key for personalized drafts)"}
            {analysisState.notice ? ` · ${analysisState.notice}` : ""}
            <button type="button" className="link-button" onClick={onAnalyze}>
              Re-analyze
            </button>
          </div>

          {analysis.recommendation === "do_not_contact" ? (
            <div className="no-message">No message suggested. We recommend not reaching out to this person.</div>
          ) : (
            <MessageReview
              message={review.message}
              approved={review.approved}
              postUrl={post.url}
              isLive={!post.isDemo}
              onChange={(text) => onReviewChange({ message: text, approved: false })}
              onApprove={() => onReviewChange({ ...review, approved: true })}
              onUnapprove={() => onReviewChange({ ...review, approved: false })}
            />
          )}
        </div>
      )}
    </article>
  );
}
