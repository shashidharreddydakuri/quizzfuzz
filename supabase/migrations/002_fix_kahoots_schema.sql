-- Fix for Kahoots table (missing columns)
alter table kahoots 
add column if not exists description text,
add column if not exists updated_at timestamptz default now();
