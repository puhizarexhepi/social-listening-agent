// lib/templateAnalyzer.js
// ---------------------------------------------------------------
// FALLBACK analyzer used when no AI key is configured (or the AI
// call fails). It uses simple rules + message templates instead of AI.
//
// It returns exactly the same shape as the AI analysis, so the
// frontend does not care which one produced the result.
// It is less smart than the AI: it cannot really understand context.
// ---------------------------------------------------------------

import { detectLifeEvent } from "./lifeEvents";

// Simple message templates per life event. [Your name] is filled in by the reviewer.
const TEMPLATES = {
  new_baby:
    "Congratulations, that is wonderful news! The first few months fly by, so enjoy every bit of it. I work with new parents on planning ahead for their family, and I'm happy to share a simple checklist if it would ever help. No pressure at all. [Your name]",
  new_home:
    "Congratulations on the new place, that is a huge milestone! Hope the unpacking goes smoothly. I help new homeowners think through protecting what they've worked for, so if questions ever come up, feel free to ask. [Your name]",
  marriage:
    "Congratulations to you both, what lovely news! Wishing you a wonderful start to married life. If you ever want a no-pressure chat about planning for the future together, I'm happy to help. [Your name]",
  new_business:
    "Congratulations on taking the leap, that takes real courage! Wishing you lots of success with it. I work with new business owners on protecting their plans and family, so feel free to reach out if questions ever come up. [Your name]",
  retirement:
    "Congratulations on your retirement, that is a big achievement! Enjoy the freedom of no plan for a while. If you ever want to talk through planning for the years ahead, I'm happy to help, no pressure. [Your name]",
};

// Very small checks for posts that are clearly not about someone's own life.
const PROMOTIONAL_PHRASES = [
  "check out", "release notes", "link in bio", "buy now", "discount", "% off", "sign up",
  "thinking about buying", "congratulations to", "one of our", "book now", "contact us",
];
const FIRST_PERSON = /\b(i|i'm|i've|we|we're|my|our|me|us)\b/gi;
const SECOND_PERSON = /\b(you|your|you're|yours)\b/gi;

// Advice and marketing posts talk to "you"; personal updates talk about "I" and "we".
function talksToReader(text) {
  // "thank you" is normal in personal posts, so it doesn't count as talking to the reader
  const you = (text.replace(/thank you/gi, "").match(SECOND_PERSON) || []).length;
  const me = (text.match(FIRST_PERSON) || []).length;
  return me === 0 || you >= me;
}
// Posts that contain web links are usually articles, shops or promotions.
const HAS_LINK = /https?:\/\/|www\.|\.(com|net|org|io|shop|blogspot)\b/i;

export function analyzeWithTemplates(post) {
  const text = post.text.toLowerCase();
  const { event, matched } = detectLifeEvent(post.text, post.tags);

  const base = {
    lifeEvent: event ? event.id : "none",
    lifeEventLabel: event ? event.label : "No clear life event",
    context: event
      ? `Keyword match suggests this post is about: ${event.label.toLowerCase()} (matched ${matched.slice(0, 3).join(", ")}).`
      : "No life-event keywords were found in this post.",
    sensitivity: event ? event.sensitivity : "low",
  };

  // Rule 1: no life event detected
  if (!event) {
    return {
      ...base,
      relevance: "Not relevant: the post does not mention a known life event.",
      recommendation: "do_not_contact",
      recommendationReason: "There is no clear life event to respond to.",
      suggestedMessage: "",
    };
  }

  // Rule 2: grief and loss are never an outreach opportunity
  if (event.sensitivity === "high") {
    return {
      ...base,
      relevance: "The person is going through a loss. This is not an appropriate moment for any outreach.",
      recommendation: "do_not_contact",
      recommendationReason: "Grief is highly sensitive. Contacting someone now could feel exploitative.",
      suggestedMessage: "",
    };
  }

  // Rule 3: looks like promotion, or is not written about the author's own life
  if (
    PROMOTIONAL_PHRASES.some((phrase) => text.includes(phrase)) ||
    HAS_LINK.test(post.text) ||
    talksToReader(post.text)
  ) {
    return {
      ...base,
      relevance: "This looks like promotional or impersonal content rather than a personal life update.",
      recommendation: "do_not_contact",
      recommendationReason: "The post does not appear to be about the author's own life event.",
      suggestedMessage: "",
    };
  }

  // Rule 4: a personal, positive life event -> friendly template
  return {
    ...base,
    relevance: `Life events like this (${event.label.toLowerCase()}) are common moments when people start thinking about protecting their family or plans.`,
    recommendation: "reach_out",
    recommendationReason: "A positive personal milestone where a friendly, low-pressure message is appropriate.",
    suggestedMessage: TEMPLATES[event.id] || "",
  };
}
