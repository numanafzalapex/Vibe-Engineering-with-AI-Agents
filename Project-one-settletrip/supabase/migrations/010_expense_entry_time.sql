alter table public.expenses add column if not exists expense_at timestamptz;

update public.expenses
set expense_at = expense_date::timestamptz
where expense_at is null;

alter table public.expenses alter column expense_at set default now();
alter table public.expenses alter column expense_at set not null;

create index if not exists idx_expenses_trip_expense_at on public.expenses (trip_id, expense_at desc);
