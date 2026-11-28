// lib/providers/demoProvider.js
// ---------------------------------------------------------------
// Demo data provider. Searches the SIMULATED posts in demoPosts.js.
// No internet connection or API key needed.
// ---------------------------------------------------------------

import { DEMO_POSTS } from "../demoPosts";

// terms: an array of lowercase search terms without "#", e.g. ["newbaby", "first home"]
export async function searchDemoPosts(terms) {
  const results = DEMO_POSTS.filter((post) => {
    const text = post.text.toLowerCase();
    const tags = post.tags.map((tag) => tag.toLowerCase());

    // A post matches if ANY search term appears in its text or hashtags.
    return terms.some((term) => {
      const termWithoutSpaces = term.replace(/\s+/g, "");
      return text.includes(term) || tags.includes(termWithoutSpaces);
    });
  });

  // Convert into the common "post" shape that every provider returns.
  return results.map((post) => ({
    id: post.id,
    source: "demo",
    platform: post.platform,
    author: post.author,
    text: post.text,
    tags: post.tags,
    // Make demo posts look recent: "3 hours ago" becomes a real date
    date: new Date(Date.now() - post.hoursAgo * 60 * 60 * 1000).toISOString(),
    url: null, // demo posts have no public link, on purpose
    isDemo: true,
  }));
}
