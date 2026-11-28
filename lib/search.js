// lib/search.js
// ---------------------------------------------------------------
// The search "brain". The API route calls searchPosts(), which:
//   1. picks the right data provider (demo or mastodon)
//   2. gets posts from it
//   3. tags each post with a detected life event + a reason
//
// To connect a new data source later (e.g. Reddit's official API),
// write a new file in lib/providers/ and add it to PROVIDERS below.
// Nothing else in the app needs to change.
// ---------------------------------------------------------------

import { searchDemoPosts } from "./providers/demoProvider";
import { searchMastodon } from "./providers/mastodonProvider";
import { detectLifeEvent } from "./lifeEvents";

export const PROVIDERS = {
  demo: searchDemoPosts,
  mastodon: searchMastodon,
};

const MAX_RESULTS = 30;

// Turn the user's input into a clean list of search terms.
// "#NewBaby, first home" -> ["newbaby", "first home"]
export function parseTerms(input) {
  return input
    .split(",")
    .flatMap((part) => (part.includes("#") ? part.split("#") : [part]))
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term.length > 1)
    .slice(0, 10);
}

export async function searchPosts({ terms, source }) {
  const provider = PROVIDERS[source];
  if (!provider) {
    throw new Error(`Unknown source "${source}"`);
  }

  const posts = await provider(terms);

  // Add a first-pass life event guess and explain why the post showed up.
  return posts.slice(0, MAX_RESULTS).map((post) => {
    const { event, matched } = detectLifeEvent(post.text, post.tags);

    const matchedTerms = terms.filter(
      (term) =>
        post.text.toLowerCase().includes(term) ||
        post.tags.map((t) => t.toLowerCase()).includes(term.replace(/\s+/g, ""))
    );

    let matchReason = matchedTerms.length
      ? `Matched your search: ${matchedTerms.map((t) => (t.includes(" ") ? `"${t}"` : `#${t}`)).join(", ")}.`
      : "Found through your hashtag search.";
    if (event) {
      matchReason += ` Mentions ${matched.slice(0, 3).join(", ")}, which suggests: ${event.label.toLowerCase()}.`;
    }

    return {
      ...post,
      detectedEvent: event ? { id: event.id, label: event.label, sensitivity: event.sensitivity } : null,
      matchReason,
    };
  });
}
