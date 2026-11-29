// components/SafetyNotice.js
// Explains the rules the tool follows. Always visible in the sidebar.

export default function SafetyNotice() {
  return (
    <div className="card safety-card">
      <h2 className="card-title">How this tool stays respectful</h2>
      <ul className="safety-list">
        <li>
          <strong>Nothing is sent automatically.</strong> The app only drafts. You copy an approved message and reply
          yourself on the platform.
        </li>
        <li>
          <strong>A person reviews every message.</strong> Copy is locked until you approve the draft.
        </li>
        <li>
          <strong>Public data, official APIs only.</strong> Live results come from Mastodon&apos;s public API. No
          scraping, no logins. People who opted out of search, and bot accounts, are skipped.
        </li>
        <li>
          <strong>Sensitive moments are skipped.</strong> Posts about grief or loss are marked &quot;Do not
          contact&quot;.
        </li>
        <li>
          <strong>Minimal data.</strong> Nothing is stored on a server. Only your recent search terms are kept in
          this browser.
        </li>
      </ul>
    </div>
  );
}
