-- Cloudnove Intelligence Terminal — schema v2
-- Run this in the Supabase SQL editor. If you already ran the v1 schema,
-- see the migration note at the bottom instead of running this fresh.

create extension if not exists "uuid-ossp";

-- Optional user-added keywords for the secondary /search page (separate from
-- the entity/source registry, which lives in code at data/sources.ts and
-- data/entities.ts since it's curated config, not user data).
create table if not exists keywords (
  id uuid primary key default uuid_generate_v4(),
  term text not null unique,
  category text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Signals collected from the source registry (RSS + YouTube + GitHub releases)
create table if not exists signals (
  id uuid primary key default uuid_generate_v4(),
  entity_id text,               -- matches data/entities.ts Entity.id, or 'general'
  source_id text,                -- matches data/sources.ts Source.id
  source_type text,               -- 'rss' | 'youtube' | 'github'
  source_label text,
  title text not null,
  url text not null,
  published_at timestamptz,
  raw_snippet text,
  score numeric,
  created_at timestamptz not null default now(),
  unique (url)
);

-- Generated content packages, one per story a producer chooses to run with
create table if not exists content_items (
  id uuid primary key default uuid_generate_v4(),
  signal_id uuid references signals(id) on delete set null,
  entity_id text,
  title text not null,
  summary text not null,
  why_it_matters text not null,
  startup_impact text not null,
  cloudnove_angle text not null,
  x_post text not null,
  thread_outline text not null,
  linkedin_post text not null,
  instagram_caption text not null,
  newsletter_draft text not null,
  source_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Ad-hoc keyword searches from the secondary /search page, cached
create table if not exists search_runs (
  id uuid primary key default uuid_generate_v4(),
  keyword text not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

-- Health status per source, updated on every refresh sweep — powers the
-- Source manager panel (which feeds are alive, which are erroring)
create table if not exists source_health (
  source_id text primary key,
  ok boolean not null,
  item_count int not null default 0,
  error text,
  checked_at timestamptz not null default now()
);

create index if not exists idx_signals_entity on signals (entity_id);
create index if not exists idx_signals_created_at on signals (created_at desc);
create index if not exists idx_signals_published_at on signals (published_at desc);
create index if not exists idx_content_items_created_at on content_items (created_at desc);
create index if not exists idx_search_runs_keyword on search_runs (keyword);

insert into keywords (term, category) values
  ('OpenAI', 'AI'),
  ('Anthropic', 'AI'),
  ('AI agents', 'AI'),
  ('YC', 'Startups'),
  ('Nigeria fintech', 'Fintech'),
  ('Creator economy', 'Creator Economy')
on conflict (term) do nothing;

alter table keywords enable row level security;
alter table signals enable row level security;
alter table content_items enable row level security;
alter table search_runs enable row level security;
alter table source_health enable row level security;

create policy "public read keywords" on keywords for select using (true);
create policy "public read signals" on signals for select using (true);
create policy "public read content_items" on content_items for select using (true);
create policy "public read search_runs" on search_runs for select using (true);
create policy "public read source_health" on source_health for select using (true);

-- ---------------------------------------------------------------------
-- Migration note (only relevant if you already ran the v1 schema):
-- v1's `briefs` table is superseded by `content_items` above, and `signals`
-- gains entity_id/source_id/source_type/score columns. Since this project
-- hasn't launched yet, the simplest path is dropping and re-running:
--   drop table if exists briefs cascade;
--   -- then run everything above
-- If you have real data in v1 tables you want to keep, migrate manually
-- instead of dropping.
-- ---------------------------------------------------------------------
