create extension if not exists pgcrypto;

create table if not exists public.profiles (id uuid primary key default gen_random_uuid(), full_name text not null, email text unique, phone text, default_currency text not null default 'USD', created_at timestamptz not null default now());
create table if not exists public.trips (id uuid primary key default gen_random_uuid(), name text not null, description text, origin text, destination text, currency text not null default 'USD', start_date date not null, end_date date not null, status text not null default 'open' check (status in ('open','settled')), created_by uuid not null references public.profiles(id), created_at timestamptz not null default now(), check (end_date >= start_date));
create table if not exists public.trip_members (trip_id uuid not null references public.trips(id) on delete cascade, profile_id uuid not null references public.profiles(id) on delete cascade, role text not null default 'member' check (role in ('owner','member')), joined_at timestamptz not null default now(), primary key (trip_id, profile_id));
create table if not exists public.expenses (id uuid primary key default gen_random_uuid(), trip_id uuid references public.trips(id) on delete set null, expense_date date not null, title text not null, category text not null default 'general', amount numeric(12,2) not null check (amount > 0), currency text not null default 'USD', paid_by uuid not null references public.profiles(id), split_type text not null default 'equal' check (split_type in ('equal','subset','exact','percentage','personal')), status text not null default 'pending' check (status in ('pending','cleared')), notes text, created_by uuid not null references public.profiles(id), created_at timestamptz not null default now());
create table if not exists public.expense_splits (id uuid primary key default gen_random_uuid(), expense_id uuid not null references public.expenses(id) on delete cascade, profile_id uuid not null references public.profiles(id), share_amount numeric(12,2) not null check (share_amount >= 0), is_cleared boolean not null default false, unique (expense_id, profile_id));
create table if not exists public.settlements (id uuid primary key default gen_random_uuid(), trip_id uuid references public.trips(id) on delete set null, from_profile uuid not null references public.profiles(id), to_profile uuid not null references public.profiles(id), amount numeric(12,2) not null check (amount > 0), currency text not null default 'USD', method text not null default 'cash', settled_date date not null default current_date, notes text, created_at timestamptz not null default now(), check (from_profile <> to_profile));
create index if not exists idx_expenses_trip_date on public.expenses (trip_id, expense_date desc);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.settlements enable row level security;
