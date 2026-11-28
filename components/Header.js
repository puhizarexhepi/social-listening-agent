// components/Header.js
// Top bar: app name, AI status and the "human review" reminder.

export default function Header({ aiEnabled }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12h3l3-8 4 16 3-8h5" />
            </svg>
          </div>
          <div>
            <div className="brand-name">Social Listening Agent</div>
            <div className="brand-sub">Life-event outreach assistant</div>
          </div>
        </div>

        <div className="header-badges">
          {aiEnabled === null ? null : aiEnabled ? (
            <span className="badge badge-green">● AI analysis on</span>
          ) : (
            <span className="badge badge-amber" title="Add ANTHROPIC_API_KEY to .env.local to enable AI">
              ● Template mode (no AI key)
            </span>
          )}
          <span className="badge badge-dark">Human review required</span>
        </div>
      </div>
    </header>
  );
}
