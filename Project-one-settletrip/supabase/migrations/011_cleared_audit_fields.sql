alter table public.expenses add column if not exists cleared_at timestamptz;
alter table public.expenses add column if not exists cleared_by uuid references public.profiles(id) on delete set null;
alter table public.settlements add column if not exists settled_at timestamptz not null default now();
