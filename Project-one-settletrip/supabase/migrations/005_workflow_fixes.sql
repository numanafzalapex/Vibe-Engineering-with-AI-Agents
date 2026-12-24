truncate table public.settlements, public.expense_splits, public.expenses, public.trip_members, public.trips, public.profiles restart identity cascade;
alter table public.trips drop constraint if exists trips_end_date_check;
alter table public.trips alter column end_date drop not null;
alter table public.expenses alter column trip_id set not null;
