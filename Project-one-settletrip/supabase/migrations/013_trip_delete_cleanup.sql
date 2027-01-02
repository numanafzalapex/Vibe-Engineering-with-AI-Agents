create or replace function public.delete_trip_with_data(target_trip uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  transaction_ids uuid[];
begin
  if not exists (
    select 1
    from public.trips
    where id = target_trip
      and created_by = auth.uid()
  ) then
    raise exception using
      errcode = '42501',
      message = 'Only the trip owner can delete this trip.';
  end if;

  select coalesce(
    array_agg(distinct settlements.transaction_id) filter (where settlements.transaction_id is not null),
    '{}'::uuid[]
  )
  into transaction_ids
  from public.settlements
  left join public.expenses on expenses.id = settlements.expense_id
  where settlements.trip_id = target_trip
     or expenses.trip_id = target_trip;

  delete from public.settlements
  where trip_id = target_trip
     or exists (
       select 1 from public.expenses
       where expenses.id = settlements.expense_id
         and expenses.trip_id = target_trip
     );

  delete from public.expenses where trip_id = target_trip;
  delete from public.trip_contacts where trip_id = target_trip;
  delete from public.trip_members where trip_id = target_trip;

  delete from public.payment_transactions
  where id = any(transaction_ids)
    and not exists (
      select 1 from public.settlements
      where settlements.transaction_id = payment_transactions.id
    );

  delete from public.trips
  where id = target_trip
    and created_by = auth.uid();
end;
$$;

grant execute on function public.delete_trip_with_data(uuid) to authenticated;
