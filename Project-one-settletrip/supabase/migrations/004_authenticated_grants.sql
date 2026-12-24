-- PostgreSQL privileges are required before RLS policies can be evaluated.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.trips to authenticated;
grant select, insert, update, delete on table public.trip_members to authenticated;
grant select, insert, update, delete on table public.expenses to authenticated;
grant select, insert, update, delete on table public.expense_splits to authenticated;
grant select, insert, update, delete on table public.settlements to authenticated;
grant select on table public.activity_logs to authenticated;

grant usage, select on all sequences in schema public to authenticated;
