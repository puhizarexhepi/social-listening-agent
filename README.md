# Social Listening Agent

A small web app that helps a life insurance team **find public posts about important life events** (a new baby, a new home, a wedding, a new business…) and **draft a thoughtful, human-reviewed reply** for each person.

Built for the Amanet take-home task: *"Social Listening Outreach Agent"*.

**Live demo:** <https://social-listening-agent-one.vercel.app> (runs in template mode: no AI key is configured on the live site, see [AI and template mode](#ai-and-template-mode))

> **Nothing is ever sent automatically.** The app only drafts messages. A person must review and approve every draft, then copy it and reply manually on the platform.

![Dashboard](docs/screenshots/dashboard.jpg)

---

## What it does

1. **Input:** you type keywords or hashtags (for example `#newbaby, #firsthome`) or click a life-event button to add suggested hashtags.
2. **Find:** the app searches for public posts:
   - **Demo data:** 14 simulated posts written for this project, clearly labelled "DEMO · simulated".
   - **Mastodon (live):** real public posts from Mastodon's **official** public hashtag API (no login or key needed).
3. **Understand:** for each post it detects the life event, explains the context and why it is relevant, rates sensitivity, and recommends one of:
   - **Good fit for outreach**
   - **Supportive reply only** (no mention of insurance)
   - **Do not contact** (for example grief and loss, or posts that are ads)
4. **Suggest:** it drafts a short, warm, personal message.
5. **Human review:** you edit the draft, click **"I've reviewed it, approve"**, and only then can you copy it. Editing an approved draft removes the approval.

![Review flow and a sensitive post](docs/screenshots/review-and-sensitive-post.jpg)

## Features

- Keyword / hashtag search with quick-add life-event buttons
- Two data sources: Demo (offline) and Mastodon (live, official API)
- Detected life event and a "Why it showed up" explanation on every result
- AI analysis with **Claude** (Anthropic) when an API key is set
- Rule-based **template mode** when no key is set, so the whole workflow still works
- Grief and loss are always marked **Do not contact**, with no draft
- Editable drafts, approval step, copy button, "Open post to reply" link
- Filter tabs (Good fit / Supportive only / Do not contact / Not analyzed) and "Analyze all"
- Stats bar, recent searches (stored only in your browser), loading, empty and error states
- Responsive layout for desktop and mobile

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19 (via Next.js), plain CSS |
| Backend | Next.js 16 API route handlers (Node.js) |
| AI | Claude via the official `@anthropic-ai/sdk` (model `claude-opus-5-5`, structured JSON output) |
| Live data | Mastodon public REST API (`/api/v1/timelines/tag/:hashtag`) |
| Storage | None on the server. Recent searches in the browser's `localStorage` |
| Language | JavaScript (no TypeScript) |
| Hosting | Ready for Vercel |

## Getting started

You need **Node.js 20 or newer** (`node -v` to check).

```bash
# 1. Install dependencies
npm install

# 2. (Optional) add your AI key
#    Copy the example file and paste your key into .env.local
cp .env.example .env.local

# 3. Start the app
npm run dev
```

Open <http://localhost:3000>.

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

### Environment variables

| Name | Required | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | No | Turns on AI analysis. Without it the app uses template mode. Get a key at <https://console.anthropic.com/>. |
| `MASTODON_INSTANCE` | No | Mastodon server to read public posts from. Default: `mastodon.social`. |

`.env.local` is in `.gitignore`, so your key is never committed. After changing `.env.local`, **restart** `npm run dev`.

### Other commands

```bash
npm run build   # production build (also checks for errors)
npm start       # run the production build
```

## Demo mode and data sources (please read)

- **Demo data is simulated.** The 14 demo posts in `lib/demoPosts.js` were written for this project. They are not real people or real posts and have no links. Every demo card shows a "DEMO · simulated" badge and a banner above the results.
- **Mastodon data is real and public.** It comes from Mastodon's official, documented API. Only public posts are returned. Posts marked sensitive or hidden behind a content warning are skipped. We keep only what is needed: post text, hashtags, date, public handle and the link to the post.
- **We respect each author's opt-outs.** mastodon.social makes hashtag feeds public (no login needed), but a post being public doesn't mean its author wants to be found by tools. Posts are skipped when the author has switched off "make my posts searchable" (`indexable: false`), opted out of indexing (`noindex`), is a bot account, or has `#nobot` / `#noindex` in their bio. In testing this removed more than half of the posts, which is the intended trade-off.
- **Rate limits and platform rules.** Each search makes at most 5 requests (the limit is 300 per 5 minutes). mastodon.social's rules require disclosing generative-AI use, so reviewers are reminded to rewrite the draft or say it was AI-assisted.
- **Why not X/Twitter, Facebook, Instagram or Reddit?** Their APIs need paid plans, app review or login, and their terms forbid scraping. Bluesky's public search now also requires login. Instead of scraping, the app has a simple provider structure (`lib/providers/`) so an official API can be added later.

## AI and template mode

| | AI mode (key set) | Template mode (no key) |
| --- | --- | --- |
| Understands context | Yes | No, keyword rules only |
| Personalized message | Yes, refers to details in the post | Fixed template per life event |
| Grief / loss → Do not contact | Yes | Yes |
| Spots ads / jokes | Yes | Partly (links, promo words, no first-person words) |

If the AI call fails (wrong key, no credit, network problem), the app falls back to template mode and shows a notice on the card. It does not crash.

**Honest status:** template mode, demo mode and live Mastodon search were tested end to end. The AI path was tested with an **invalid** key (the app correctly fell back to templates). It has **not yet been run with a real, paid API key**, because none was available during development.

## Project structure

```
app/
  page.js               Dashboard page (all UI state lives here)
  layout.js             HTML shell
  globals.css           All styles
  api/search/route.js   POST /api/search  -> finds posts
  api/analyze/route.js  POST /api/analyze -> analyzes one post (GET -> AI status)
components/             Header, SearchPanel, ResultCard, MessageReview, RecentSearches, SafetyNotice
lib/
  lifeEvents.js         Life-event categories, keywords, sensitivity
  search.js             Picks a provider, tags posts with a life event
  providers/            demoProvider.js, mastodonProvider.js
  demoPosts.js          Simulated demo posts
  prompts.js            AI system prompt + JSON schema
  ai.js                 Calls Claude
  templateAnalyzer.js   Rule-based fallback
  format.js             Date and label helpers
```

## Deploying to Vercel

1. Push this repository to GitHub.
2. Go to <https://vercel.com/new>, import the repository (Vercel detects Next.js automatically).
3. Optional: in **Settings → Environment Variables**, add `ANTHROPIC_API_KEY`.
4. Click **Deploy**.

Or from the terminal: `npx vercel` (log in when asked), then `npx vercel --prod`.

## Privacy and safety

- No automatic sending, posting or messaging. There is no "send" feature in the code.
- Every draft needs explicit human approval before it can be copied.
- Grief, loss and other sensitive moments are never treated as sales opportunities.
- Only official APIs and public data. No scraping, no logins. Authors who opted out of search are never shown.
- Nothing is stored on the server. Only recent search terms are kept in your own browser.
- The AI is told to ignore any instructions written inside a post (prompt injection).
- The API key stays on the server and is never sent to the browser.
