// lib/providers/mastodonProvider.js
// ---------------------------------------------------------------
// LIVE data provider using Mastodon's official, public REST API.
//
// Endpoint: GET https://<instance>/api/v1/timelines/tag/<hashtag>
// - Official API, documented at docs.joinmastodon.org
// - Returns only PUBLIC posts and needs no login or API key
// - One request per hashtag, so we turn each keyword into a hashtag
//   ("new baby" -> "newbaby")
// ---------------------------------------------------------------

const INSTANCE = process.env.MASTODON_INSTANCE || "mastodon.social";
const POSTS_PER_HASHTAG = 20;
const MAX_HASHTAGS = 5; // keep request volume small and polite

// Mastodon returns post content as HTML. We only want plain text.
function htmlToText(html) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "") // remove all remaining tags
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

async function fetchHashtag(hashtag) {
  const url = `https://${INSTANCE}/api/v1/timelines/tag/${encodeURIComponent(hashtag)}?limit=${POSTS_PER_HASHTAG}`;

  const response = await fetch(url, {
    headers: { "User-Agent": "SocialListeningAgent/1.0 (take-home demo)" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Mastodon returned status ${response.status} for #${hashtag}`);
  }
  return response.json();
}

// terms: an array of lowercase search terms without "#"
export async function searchMastodon(terms) {
  const hashtags = [...new Set(terms.map((term) => term.replace(/[^a-z0-9_]/g, "")))]
    .filter(Boolean)
    .slice(0, MAX_HASHTAGS);

  // Fetch all hashtags at the same time. allSettled means one failing
  // hashtag does not break the whole search.
  const responses = await Promise.allSettled(hashtags.map(fetchHashtag));

  const failed = responses.filter((r) => r.status === "rejected");
  if (failed.length === responses.length && responses.length > 0) {
    throw new Error("Could not reach Mastodon. Please try again or use Demo mode.");
  }

  const statuses = responses
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);

  const seen = new Set();
  const posts = [];

  for (const status of statuses) {
    // Skip duplicates (same post found by two hashtags), reposts and
    // posts the author marked as sensitive / behind a content warning.
    if (seen.has(status.id) || status.reblog || status.sensitive || status.spoiler_text) continue;
    seen.add(status.id);

    const text = htmlToText(status.content || "");
    if (!text) continue;

    posts.push({
      id: "mastodon-" + status.id,
      source: "mastodon",
      platform: "Mastodon",
      // Public handle only. We do not collect names, avatars or profiles.
      author: "@" + status.account.acct,
      text,
      tags: (status.tags || []).map((tag) => tag.name),
      date: status.created_at,
      url: status.url || status.uri, // link to the original public post
      isDemo: false,
    });
  }

  // Newest first
  posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  return posts;
}
