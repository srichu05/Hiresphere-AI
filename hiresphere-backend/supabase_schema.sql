-- Run this in your Supabase SQL editor

-- Analyses table
create table analyses (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  raw_text text,
  technical_skills jsonb default '[]',
  soft_skills jsonb default '[]',
  role_matches jsonb default '[]',
  gap_analysis jsonb default '{}',
  ai_summary text,
  created_at timestamptz default now()
);

-- Chat messages table
create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  analysis_id uuid references analyses(id) on delete cascade,
  role text check (role in ('user', 'assistant')),
  content text,
  created_at timestamptz default now()
);

-- Row Level Security (enable in Supabase dashboard too)
alter table analyses enable row level security;
alter table chat_messages enable row level security;
