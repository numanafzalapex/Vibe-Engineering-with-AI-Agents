alter table public.settlements add column if not exists expense_id uuid references public.expenses(id) on delete set null;
alter table public.settlements add column if not exists to_contact_id uuid references public.trip_contacts(id) on delete set null;
alter table public.settlements alter column to_profile drop not null;
alter table public.expense_splits add column if not exists settlement_id uuid references public.settlements(id) on delete set null;
create index if not exists idx_settlements_expense on public.settlements(expense_id);
