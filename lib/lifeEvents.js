// lib/lifeEvents.js
// ---------------------------------------------------------------
// The list of life events the app knows about.
// This one file is used by the search page (category chips),
// the search API (to tag each post) and the template analyzer.
//
// To add a new life event, add one object to LIFE_EVENTS below.
// ---------------------------------------------------------------

export const LIFE_EVENTS = [
  {
    id: "new_baby",
    label: "New baby",
    // Hashtags we suggest when the user clicks this category
    hashtags: ["newbaby", "pregnant", "babyonboard", "newborn"],
    // Words we look for in a post's text to detect this event
    keywords: ["new baby", "newborn", "pregnant", "expecting", "baby girl", "baby boy", "due date", "maternity", "paternity"],
    // How careful we must be when reaching out: low | medium | high
    sensitivity: "low",
  },
  {
    id: "new_home",
    label: "Buying a house",
    hashtags: ["newhome", "firsthome", "homeowner", "mortgage"],
    keywords: ["new home", "first home", "bought a house", "closing day", "mortgage", "homeowner", "got the keys", "moving in"],
    sensitivity: "low",
  },
  {
    id: "marriage",
    label: "Getting married",
    hashtags: ["justmarried", "engaged", "wedding", "newlyweds"],
    keywords: ["just married", "engaged", "wedding", "newlyweds", "fiancé", "fiance", "honeymoon", "said yes"],
    sensitivity: "low",
  },
  {
    id: "new_business",
    label: "Starting a business",
    hashtags: ["smallbusiness", "entrepreneur", "startup", "newbusiness"],
    keywords: ["my own business", "started a business", "launched my", "small business", "entrepreneur", "self-employed", "quit my job", "first client"],
    sensitivity: "medium",
  },
  {
    id: "retirement",
    label: "Retirement",
    hashtags: ["retirement", "retired", "retirementlife"],
    keywords: ["retired", "retirement", "last day at work", "pension"],
    sensitivity: "medium",
  },
  {
    id: "bereavement",
    label: "Loss of a family member",
    hashtags: ["grief", "rip", "inlovingmemory", "loss"],
    keywords: ["passed away", "lost my", "funeral", "grief", "grieving", "in loving memory", "rest in peace", "condolences"],
    // Grief is the most sensitive case: the app should never pitch here.
    sensitivity: "high",
  },
];

// Find a life event object by its id, e.g. getLifeEvent("new_baby")
export function getLifeEvent(id) {
  return LIFE_EVENTS.find((event) => event.id === id) || null;
}

// Look at a piece of text (and optional hashtags) and guess which life event
// it is about, using simple keyword matching. Returns:
//   { event: <life event object or null>, matched: ["pregnant", ...] }
// This is a quick first pass. The AI analysis later gives the real judgement.
export function detectLifeEvent(text, tags = []) {
  const lowerText = text.toLowerCase();
  const lowerTags = tags.map((tag) => tag.toLowerCase());

  let best = { event: null, matched: [] };

  for (const event of LIFE_EVENTS) {
    const matched = [];

    for (const keyword of event.keywords) {
      if (lowerText.includes(keyword)) matched.push(keyword);
    }
    for (const hashtag of event.hashtags) {
      if (lowerTags.includes(hashtag)) matched.push("#" + hashtag);
    }

    // Keep the event with the most matches
    if (matched.length > best.matched.length) {
      best = { event, matched };
    }
  }

  return best;
}
