create table if not exists public.payment_transactions (id uuid primary key default gen_random_uuid(), paid_by uuid not null references public.profiles(id), total_amount numeric(12,2) not null check (total_amount > 0), currency text not null, method text not null default 'cash', paid_at timestamptz not null default now(), notes text);
alter table public.settlements add column if not exists transaction_id uuid references public.payment_transactions(id) on delete set null;
alter table public.payment_transactions enable row level security;
grant select, insert, update on public.payment_transactions to authenticated;
create policy "users view own payment transactions" on public.payment_transactions for select using (paid_by = auth.uid() or public.is_superadmin());
create policy "users create own payment transactions" on public.payment_transactions for insert with check (paid_by = auth.uid());
create index if not exists idx_payment_transactions_paid_at on public.payment_transactions(paid_at desc);
