// app/api/analyze/route.js
// ---------------------------------------------------------------
// Backend endpoint for analyzing ONE post.
//
// GET  /api/analyze  -> { aiEnabled: true/false }  (used for the status badge)
// POST /api/analyze  -> body { post } -> { analysis, mode, notice }
//
// mode is "ai" when Claude produced the analysis, or "template" when the
// rule-based fallback was used (no API key, or the AI call failed).
//
// This endpoint only RETURNS a draft. It never sends anything anywhere.
// ---------------------------------------------------------------

import { NextResponse } from "next/server";
import { analyzeWithClaude, isAiEnabled } from "@/lib/ai";
import { analyzeWithTemplates } from "@/lib/templateAnalyzer";

export async function GET() {
  return NextResponse.json({ aiEnabled: isAiEnabled() });
}

export async function POST(request) {
  let post;
  try {
    const body = await request.json();
    post = body.post;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Only accept the fields we need, and cap the text length.
  if (!post || typeof post.text !== "string" || !post.text.trim()) {
    return NextResponse.json({ error: "A post with text is required." }, { status: 400 });
  }
  const cleanPost = {
    text: post.text.slice(0, 2000),
    platform: String(post.platform || "Unknown"),
    date: String(post.date || ""),
    tags: Array.isArray(post.tags) ? post.tags.slice(0, 20).map(String) : [],
  };

  // 1) No API key -> use the template analyzer straight away
  if (!isAiEnabled()) {
    return NextResponse.json({
      analysis: analyzeWithTemplates(cleanPost),
      mode: "template",
      notice: "No AI key configured: using rule-based templates.",
    });
  }

  // 2) Try the AI. If it fails, fall back to templates instead of showing an error.
  try {
    const analysis = await analyzeWithClaude(cleanPost);
    return NextResponse.json({ analysis, mode: "ai" });
  } catch (error) {
    console.error("AI analysis failed, using templates:", error.message);
    return NextResponse.json({
      analysis: analyzeWithTemplates(cleanPost),
      mode: "template",
      notice: "The AI service could not be reached, so a rule-based template was used.",
    });
  }
}
