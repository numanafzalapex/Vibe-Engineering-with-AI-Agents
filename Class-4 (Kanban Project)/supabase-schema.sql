create table if not exists public.board_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.board_states enable row level security;

create policy "Users can read their own board"
on public.board_states for select
using (auth.uid() = user_id);

create policy "Users can create their own board"
on public.board_states for insert
with check (auth.uid() = user_id);

create policy "Users can update their own board"
on public.board_states for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
