create table if not exists public.trip_contacts (id uuid primary key default gen_random_uuid(), trip_id uuid not null references public.trips(id) on delete cascade, full_name text not null, email text, phone text, created_at timestamptz not null default now());
create index if not exists idx_trip_contacts_trip on public.trip_contacts(trip_id);
alter table public.trip_contacts enable row level security;
grant select, insert, update, delete on public.trip_contacts to authenticated;
create policy "trip members view contacts" on public.trip_contacts for select using (public.is_trip_member(trip_id));
create policy "trip owners manage contacts" on public.trip_contacts for all using (exists (select 1 from public.trips where id = trip_id and created_by = auth.uid())) with check (exists (select 1 from public.trips where id = trip_id and created_by = auth.uid()));
