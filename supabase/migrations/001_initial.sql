-- Users (extends Supabase auth.users)
create table profiles (
  id uuid references auth.users primary key,
  name text,
  created_at timestamptz default now()
);

-- Kahoots
create table kahoots (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  creator_id uuid references profiles(id),
  is_public boolean default false,
  created_at timestamptz default now()
);

-- Questions  
create table questions (
  id uuid primary key default gen_random_uuid(),
  kahoot_id uuid references kahoots(id) on delete cascade,
  type text check (type in ('mcq', 'tf', 'poll')),
  text text not null,
  options jsonb not null,
  time_limit int default 20,
  points int default 1000,
  "order" int not null
);

-- Game Sessions
create table sessions (
  id uuid primary key default gen_random_uuid(),
  kahoot_id uuid references kahoots(id),
  host_id uuid references profiles(id),
  pin text unique not null,
  status text default 'lobby',
  current_question int default 0
);

-- Players (anonymous, no auth needed)
create table players (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  nickname text not null,
  score int default 0
);

-- Enable Realtime
alter publication supabase_realtime add table sessions;
alter publication supabase_realtime add table players;
