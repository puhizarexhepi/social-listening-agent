// lib/ai.js
// ---------------------------------------------------------------
// Sends one post to Claude (Anthropic's AI) and gets back an
// analysis + suggested message as JSON.
//
// This file only ever runs on the SERVER (inside an API route),
// so the API key is never sent to the browser.
// ---------------------------------------------------------------

import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, ANALYSIS_SCHEMA, buildUserPrompt } from "./prompts";

const MODEL = "claude-opus-5-5";

// True when an API key has been configured in .env.local (or on Vercel)
export function isAiEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export async function analyzeWithClaude(post) {
  // The SDK automatically reads ANTHROPIC_API_KEY from the environment.
  const client = new Anthropic();

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(post) }],
    output_config: {
      effort: "low", // a short classification + message does not need deep reasoning
      format: { type: "json_schema", schema: ANALYSIS_SCHEMA }, // forces valid JSON
    },
    // If the model declines a request, let the API retry it on a fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  if (response.stop_reason === "refusal") {
    throw new Error("The AI declined to analyze this post.");
  }

  // The answer is in the first "text" block of the response.
  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock) {
    throw new Error("The AI returned an empty response.");
  }

  const analysis = JSON.parse(textBlock.text);

  // Safety net: even if the AI forgets, never show a draft for "do not contact".
  if (analysis.recommendation === "do_not_contact") {
    analysis.suggestedMessage = "";
  }
  return analysis;
}
