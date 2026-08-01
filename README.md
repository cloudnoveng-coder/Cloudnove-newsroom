# Cloudnove Intelligence Terminal

An AI agent that monitors 40+ curated sources (company blogs, YouTube channels,
GitHub releases, and general tech press) across the AI labs, big tech, VCs,
accelerators, and the African tech ecosystem — scores and deduplicates what it
finds, clusters it into narratives, merges each company's activity into a
single timeline, and turns high-signal stories into publish-ready content
(X post, thread outline, LinkedIn post, Instagram caption, newsletter draft,
Cloudnove angle).

The homepage **is** the newsroom dashboard — no search-first flow. Search is
a secondary tool for one-off keyword lookups outside the tracked registry.

## Stack

- **Frontend/Backend:** Next.js 14 (App Router) + Tailwind CSS
- **AI:** OpenAI API (`gpt-4o-mini` by default, swappable in `lib/openai.ts`)
- **Sources:** RSS + YouTube channel feeds + GitHub release feeds (`data/sources.ts`, `lib/connectors.ts`)
- **Database:** Supabase (Postgres)
- **Scheduling:** GitHub Actions (15-min sweep) + Vercel Cron (daily brief) — see below
- **Deployment:** Vercel

## Architecture

```
cloudnove-intelligence/
├── app/
│   ├── api/
│   │   ├── refresh/    → ingestion sweep (RSS+YouTube+GitHub → score → dedupe → store)
│   │   ├── signals/    → list stored signals (filter by entity, order by score)
│   │   ├── narrative/  → narrative clusters + dominant narrative
│   │   ├── entities/   → entity roster, accelerating leaderboard, single timeline
│   │   ├── sources/    → source registry + health status
│   │   ├── content/    → generate/list/fetch content packages
│   │   ├── keywords/   → saved keywords for the secondary /search page
│   │   └── search/     → ad-hoc keyword search (secondary workflow)
│   ├── page.tsx         → newsroom dashboard (homepage)
│   ├── entities/        → entity timeline explorer
│   ├── content/[id]/    → full content package for one story
│   └── search/          → secondary keyword search
├── components/           → dashboard panels (TickerBar, SignalRow, NarrativePanel, etc.)
├── data/
│   ├── entities.ts       → the 16-entity roster
│   └── sources.ts        → the source registry (RSS/YouTube/GitHub URLs per entity)
├── lib/
│   ├── connectors.ts      → unified fetch layer for all three source types
│   ├── rss.ts             → low-level feed parser
│   ├── signals.ts         → scoring + deduplication
│   ├── narrative.ts       → narrative clustering
│   ├── entities.ts        → entity timeline merging + "accelerating" detection
│   ├── content.ts         → content-engine prompts (OpenAI)
│   ├── markdown.ts        → markdown export for briefs/content
│   └── scheduler.ts       → automation cadence, single source of truth for the UI
└── supabase/schema.sql
```

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run `supabase/schema.sql`.
3. Grab your project URL, anon key, and **service role key** from Project Settings → API.

## 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
CRON_SECRET=            # optional — see note in app/api/refresh/route.ts
```

## 3. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. Click **Refresh now** in the top bar to run
a manual ingestion sweep (there's no data until the first sweep runs).

## 4. How the pipeline works

1. **`/api/refresh`** fetches every source in `data/sources.ts` in parallel
   (RSS, YouTube channel feeds, GitHub release feeds), scores each item
   (recency × source-tier weighting — a GitHub release or blog post outweighs
   general press pickup), and deduplicates near-identical stories covered by
   multiple outlets before storing them.
2. **`lib/narrative.ts`** clusters recent signals by shared significant words
   to find "everyone is covering the same story right now" — the
   highest-scored multi-source cluster is the **dominant narrative**.
3. **`lib/entities.ts`** merges every signal tagged to a company (blog +
   YouTube + GitHub) into one timeline, and flags **coordinated activity**
   when 2+ source types fire within 12 hours — e.g. a blog post, a YouTube
   upload, and a GitHub release all landing the same afternoon.
4. Clicking **Generate** on any signal calls **`/api/content`**, which asks
   OpenAI (in the Cloudnove voice defined in `lib/content.ts`) for a full
   package: summary, why it matters, startup impact, Cloudnove angle, X
   post, thread outline, LinkedIn post, Instagram caption, and newsletter
   draft — viewable at `/content/[id]` with one-click copy and Markdown export.

## 5. Automation — why two schedulers

Vercel's free (Hobby) plan only allows cron jobs to run **once per day** —
a 15-minute schedule fails to deploy on that tier. So:

- **`vercel.json`** has one daily cron (`/api/refresh?brief=true`, 07:00 UTC)
  — Hobby-compatible, compiles the prior day's dominant narrative + top
  signals into an exportable daily brief.
- **`.github/workflows/refresh.yml`** runs the actual 15-minute ingestion
  sweep via GitHub Actions' free scheduled workflows (GitHub Actions has no
  such daily cap). After deploying to Vercel, add a repo secret `APP_URL`
  set to your deployed URL, and the workflow will hit `/api/refresh` every
  15 minutes automatically.

If you're on Vercel Pro, you can instead move the 15-minute schedule into
`vercel.json` directly (`"schedule": "*/15 * * * *"`) and drop the GitHub
Actions workflow.

## 6. Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel, add the environment variables from step 2.
3. Deploy.
4. Add the `APP_URL` secret in your GitHub repo (Settings → Secrets and
   variables → Actions) so the 15-minute refresh workflow can reach it.

## Notes for v3

- The source registry in `data/sources.ts` is a curated starting set (~30
  sources), not a fabricated 200+ list — every URL follows a real,
  documented feed pattern, and a couple of entities (xAI, Techstars,
  Sequoia, Benchmark) don't have a confirmed public feed yet and are marked
  as TODOs in the file. Expand it as you confirm more.
- YouTube only exposes RSS by channel ID (not by `@handle`) — look one up
  via the channel's "Share channel" option, then add a `youtubeFeedUrl("UC...")`
  entry.
- The narrative clustering and entity-acceleration detection are heuristic
  (word-overlap and time-window based), not embeddings-based — good enough
  to demo, worth upgrading if false clusters show up at scale.
- No auth in this MVP — the dashboard is public read-only via Supabase RLS.
