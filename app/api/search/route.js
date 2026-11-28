// app/api/search/route.js
// ---------------------------------------------------------------
// Backend endpoint: POST /api/search
//
// Request body:  { "keywords": "#newbaby, first home", "source": "demo" }
// Response body: { "posts": [...], "source": "demo", "terms": [...] }
//
// Nothing is saved on the server. We fetch, tag and return the posts.
// ---------------------------------------------------------------

import { NextResponse } from "next/server";
import { parseTerms, searchPosts, PROVIDERS } from "@/lib/search";

export async function POST(request) {
  try {
    const body = await request.json();
    const keywords = String(body.keywords || "");
    const source = String(body.source || "demo");

    const terms = parseTerms(keywords);

    // Basic input validation
    if (terms.length === 0) {
      return NextResponse.json(
        { error: "Please enter at least one keyword or hashtag." },
        { status: 400 }
      );
    }
    if (!PROVIDERS[source]) {
      return NextResponse.json({ error: "Unknown data source." }, { status: 400 });
    }

    const posts = await searchPosts({ terms, source });
    return NextResponse.json({ posts, source, terms });
  } catch (error) {
    console.error("Search failed:", error);
    return NextResponse.json(
      { error: error.message || "Search failed. Please try again." },
      { status: 500 }
    );
  }
}
