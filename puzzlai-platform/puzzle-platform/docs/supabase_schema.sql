-- ═══════════════════════════════════════════════════════
--  PuzzlAI — Supabase Database Schema
--  Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════════════════

-- 1. Users table (extends Supabase Auth)
create table if not exists public.profiles (
  id           uuid references auth.users on delete cascade primary key,
  name         text not null,
  avatar_url   text,
  total_score  int default 0,
  rank         text default 'Novice',
  streak       int default 0,
  last_played  date,
  created_at   timestamptz default now()
);

-- 2. Puzzles table (cached AI-generated puzzles)
create table if not exists public.puzzles (
  id           text primary key,          -- e.g. "daily-2025-01-15"
  type         text not null,             -- logic | wordgame | math
  difficulty   text not null,             -- easy | medium | hard
  title        text not null,
  question     text not null,
  options      jsonb not null,            -- ["A) ...", "B) ..."]
  answer       text not null,             -- "A"
  explanation  text,
  hint         text,
  points       int default 100,
  is_daily     boolean default false,
  created_at   timestamptz default now()
);

-- 3. Scores table
create table if not exists public.scores (
  id           bigserial primary key,
  user_id      text not null,
  puzzle_id    text not null,
  score        int not null,
  time_ms      int not null,
  correct      boolean default true,
  created_at   timestamptz default now()
);

-- 4. Indexes for performance
create index if not exists scores_user_id_idx on public.scores(user_id);
create index if not exists scores_created_at_idx on public.scores(created_at);
create index if not exists puzzles_is_daily_idx on public.puzzles(is_daily);

-- 5. Leaderboard view
create or replace view public.leaderboard as
select
  user_id                          as name,
  sum(score)                       as score,
  count(*)                         as puzzles_solved,
  row_number() over (order by sum(score) desc) as rank
from public.scores
group by user_id
order by score desc
limit 100;

-- 6. Row Level Security
alter table public.profiles enable row level security;
alter table public.scores   enable row level security;

-- Profiles: users can only edit their own
create policy "Users can view all profiles"
  on public.profiles for select using (true);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Scores: anyone can insert, all can view
create policy "Anyone can insert scores"
  on public.scores for insert with check (true);
create policy "Anyone can view scores"
  on public.scores for select using (true);
