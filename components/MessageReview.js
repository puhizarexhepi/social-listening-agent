// components/MessageReview.js
// The human-review step for one suggested message:
// edit the draft -> approve it -> copy it -> reply manually on the platform.
// There is deliberately NO "send" button anywhere in the app.

"use client";

import { useState } from "react";

export default function MessageReview({ message, approved, onChange, onApprove, onUnapprove, postUrl, isLive }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Could not copy automatically. Please select the text and copy it manually.");
    }
  }

  return (
    <div className={`review ${approved ? "review-approved" : ""}`}>
      <div className="review-header">
        <span className="section-label">Suggested message</span>
        {approved ? (
          <span className="badge badge-green">✓ Approved by you</span>
        ) : (
          <span className="badge badge-amber">Draft · needs your review</span>
        )}
      </div>

      <textarea
        className="input review-text"
        rows={5}
        value={message}
        // Editing an approved message removes the approval: it must be reviewed again.
        onChange={(e) => onChange(e.target.value)}
        aria-label="Suggested message"
      />
      <div className="review-footer">
        <span className="hint">{message.length} characters · Replace [Your name] before sending.</span>
      </div>

      <div className="review-actions">
        {approved ? (
          <>
            <button type="button" className="btn btn-primary" onClick={handleCopy}>
              {copied ? "Copied!" : "Copy message"}
            </button>
            {postUrl && (
              <a className="btn btn-secondary" href={postUrl} target="_blank" rel="noopener noreferrer">
                Open post to reply ↗
              </a>
            )}
            <button type="button" className="btn btn-ghost" onClick={onUnapprove}>
              Undo approval
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onApprove} disabled={!message.trim()}>
            I&apos;ve reviewed it, approve
          </button>
        )}
      </div>
      <p className="hint review-note">
        This app never sends messages. After approving, copy the text and post it yourself on the platform.
      </p>
      {isLive && (
        <p className="hint review-note">
          Platform rules: mastodon.social requires generative-AI use to be disclosed, so rewrite the draft in your own
          words or mention it was AI-assisted. Contact each person once, and never again if they don&apos;t reply or
          block you.
        </p>
      )}
    </div>
  );
}
