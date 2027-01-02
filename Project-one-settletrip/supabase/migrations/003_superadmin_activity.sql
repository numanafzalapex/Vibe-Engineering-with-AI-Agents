alter table public.profiles add column if not exists role text not null default 'member' check (role in ('member','admin','superadmin'));
create table if not exists public.activity_logs (id uuid primary key default gen_random_uuid(), actor_id uuid references public.profiles(id) on delete set null, action text not null, table_name text not null, record_id uuid, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);

create or replace function public.is_superadmin() returns boolean language sql security definer stable set search_path = public as $$ select exists (select 1 from public.profiles p join auth.users u on u.id = p.id where p.id = auth.uid() and p.role = 'superadmin' and u.email = 'numanafzalapex@gmail.com'); $$;

create policy "superadmins view all profiles" on public.profiles for select using (public.is_superadmin());
create policy "superadmins manage profiles" on public.profiles for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "superadmins view all trips" on public.trips for select using (public.is_superadmin());
create policy "superadmins manage trips" on public.trips for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "superadmins view all memberships" on public.trip_members for select using (public.is_superadmin());
create policy "superadmins manage memberships" on public.trip_members for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "superadmins view all expenses" on public.expenses for select using (public.is_superadmin());
create policy "superadmins manage expenses" on public.expenses for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "superadmins view all splits" on public.expense_splits for select using (public.is_superadmin());
create policy "superadmins manage splits" on public.expense_splits for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "superadmins view all settlements" on public.settlements for select using (public.is_superadmin());
create policy "superadmins manage settlements" on public.settlements for all using (public.is_superadmin()) with check (public.is_superadmin());
create policy "superadmins view activity" on public.activity_logs for select using (public.is_superadmin());

create or replace function public.log_activity() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.activity_logs(actor_id, action, table_name, record_id, metadata) values (auth.uid(), tg_op, tg_table_name, coalesce(new.id, old.id), jsonb_build_object('record', case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)); return coalesce(new, old); end; $$;
drop trigger if exists log_trips_activity on public.trips;
create trigger log_trips_activity after insert or update or delete on public.trips for each row execute procedure public.log_activity();
drop trigger if exists log_expenses_activity on public.expenses;
create trigger log_expenses_activity after insert or update or delete on public.expenses for each row execute procedure public.log_activity();
drop trigger if exists log_settlements_activity on public.settlements;
create trigger log_settlements_activity after insert or update or delete on public.settlements for each row execute procedure public.log_activity();

update public.profiles p set role = 'superadmin' from auth.users u where u.id = p.id and lower(u.email) = 'numanafzalapex@gmail.com';
