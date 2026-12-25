alter table public.expenses drop constraint if exists expenses_trip_id_fkey;
alter table public.expenses add constraint expenses_trip_id_fkey foreign key (trip_id) references public.trips(id) on delete cascade;
