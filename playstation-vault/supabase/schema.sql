-- Run this entire script in Supabase → SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  platform text not null default 'PS5' check (platform in ('PS5','PS4','PS VR2','PS VR')),
  genre text not null default 'Uncategorised',
  status text not null default 'Backlog' check (status in ('Backlog','Playing','Completed','On Hold','Wishlist')),
  hours numeric(8,1) not null default 0 check (hours >= 0),
  rating numeric(3,1) check (rating is null or (rating >= 0 and rating <= 10)),
  cover text,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.games enable row level security;
create policy "Users can read own games" on public.games for select using (auth.uid() = user_id);
create policy "Users can add own games" on public.games for insert with check (auth.uid() = user_id);
create policy "Users can update own games" on public.games for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own games" on public.games for delete using (auth.uid() = user_id);
create index if not exists games_user_created_idx on public.games(user_id, created_at desc);

-- Table privileges allow API operations. The policies above restrict them to the owner.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.games TO authenticated;

-- Session history and personal tracking, protected by the game owner policies.
ALTER TABLE public.games ADD COLUMN IF NOT EXISTS tracker jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Private per-user display settings.
create table public.vault_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 gamertag text not null default '' check (char_length(gamertag)<=24),
 avatar text not null default '' check (char_length(avatar)<=120000 and (avatar='' or avatar like 'data:image/jpeg;base64,%')),
 theme text not null default 'Aurora' check (theme in ('Aurora','Ocean','Nebula','Ember','OLED')),
 motion boolean not null default true
);
alter table public.vault_preferences enable row level security;
revoke all on public.vault_preferences from anon, authenticated;
grant select, insert, update on public.vault_preferences to authenticated;
create policy vault_preferences_owner on public.vault_preferences for all to authenticated
 using (auth.uid()=user_id) with check (auth.uid()=user_id);
