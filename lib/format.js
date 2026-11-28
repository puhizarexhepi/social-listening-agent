// lib/format.js
// Small helpers for displaying data in the UI.

// "2026-11-28T10:00:00Z" -> "3h ago" / "2d ago" / "12 Nov 2026"
export function timeAgo(isoDate) {
  const date = new Date(isoDate);
  if (isNaN(date)) return "";

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Labels and colours for the AI's recommendation
export const RECOMMENDATIONS = {
  reach_out: { label: "Good fit for outreach", tone: "green" },
  reply_gently: { label: "Supportive reply only", tone: "amber" },
  do_not_contact: { label: "Do not contact", tone: "red" },
};
