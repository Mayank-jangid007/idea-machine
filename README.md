# Idea Machine

A small tool for a film & music studio's release days. Type the topic of your
next song, short film or YouTube video, pick the type, language and vibe — and
get back everything you need to publish:

1. **8–10 YouTube titles** — click-worthy, each with its own copy button
2. **A ready-to-paste description** — hook first line, short intro, call to action
3. **15–20 hashtags** — shown as chips, one click to copy them all

Built with Next.js (App Router) + Tailwind CSS, powered by the Google Gemini
API through a single API route. No database, no accounts — it just does one
job quickly. The last 5 generations stay in the page so you can jump back to
an earlier idea.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then paste your Gemini key in
npm run dev
```

Open http://localhost:3000.

**Getting a key:** Gemini has a free tier. Go to
[aistudio.google.com/apikey](https://aistudio.google.com/apikey), create a key,
and put it in `.env.local` as `GEMINI_API_KEY=...`.

**Demo mode:** if you skip the key, the app still works. The API route falls
back to template-based results built from your topic (different patterns per
type and language), and the UI shows a small "Demo mode" note. Handy for a
quick look — but add a key for real AI output.

## Deploy

Import the repo in [Vercel](https://vercel.com), set the `GEMINI_API_KEY`
environment variable, and deploy. No other config needed.

## Design & images

The UI is a **Swiss poster** theme: cream paper background, black ink, one
red accent, hairline rules, a scrolling red marquee band, and results laid
out as a numbered print index (01, 02, 03…) instead of cards.

Every title also carries a **cover image**. Images come from a small local
pool in `public/images` and are matched to each title by keyword theme
(rain/monsoon → the Marine Drive shot, taxi/road → the cab shot,
train/night → the last-local shot; unmatched titles rotate through the
pool). The matching lives in `lib/images.js`, and each title's image URL
travels inside the API response — so to change an image, either replace
the file in `public/images` (keep the name) or edit the URL/keywords in
`lib/images.js`. No image is ever attached at random: a title only gets a
themed match or the next pool image in rotation.

The list itself stays clean print — no thumbnails in the rows. On desktop,
**hovering a title floats its poster next to the cursor** (a tilted,
hard-shadow print that follows the mouse and switches per row); on touch
screens, tapping a title expands its poster under the row.

On first load the page shows a labelled sample result set (the three
poster titles) so the design is visible immediately; generating replaces
it.

## How I built this

- One Next.js app: a single page for the UI and one API route
  (`app/api/generate`) that talks to Gemini with a plain
  `fetch` call — no SDK, no extra weight.
- The prompt asks the model to return strict JSON (titles / description /
  hashtags), with `responseMimeType: "application/json"` set, so the UI can
  render each section separately with its own copy button. The response is
  still parsed defensively in case the model wraps it in code fences.
- The API route tries a small chain of Gemini models (flash-lite first,
  then the full flash models): a single model can return a temporary 503
  when it is overloaded, and the chain keeps generation working through
  those spikes.
- The demo fallback (`lib/demo.js`) exists so the tool is reviewable and
  testable without a key — it builds topic-aware templates instead of showing
  one canned answer.
- AI coding tools were used while building this (the brief allows it); the
  design, prompt structure and edge cases are my own.

## What I'd add next

- Thumbnail text ideas to go with each title
- A simple SEO/click score per title so the team can pick faster
- Saved history per user (right now it's per-session only)
- A "copy all three as one upload pack" export, formatted for YouTube Studio
