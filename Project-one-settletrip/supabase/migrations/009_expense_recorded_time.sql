alter table public.expenses add column if not exists recorded_at timestamptz not null default now();
