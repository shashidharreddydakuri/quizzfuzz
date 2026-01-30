-- Answers table
create table answers (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  option_id text not null,
  is_correct boolean default false,
  points int default 0,
  created_at timestamptz default now(),
  unique(player_id, question_id)
);

-- Enable Realtime for answers (if needed for host live view, though we can aggregate from players table if we update score there)
-- Let's enable it for live stats (e.g. bar chart)
alter publication supabase_realtime add table answers;
