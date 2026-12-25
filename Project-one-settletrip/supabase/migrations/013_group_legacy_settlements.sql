do $$
declare
  settlement_group record;
  new_transaction uuid;
begin
  for settlement_group in
    select expense_id, min(from_profile) as paid_by, sum(amount) as total_amount, min(currency) as currency, min(method) as method, min(settled_at) as paid_at
    from public.settlements
    where transaction_id is null and expense_id is not null
    group by expense_id
  loop
    insert into public.payment_transactions (paid_by, total_amount, currency, method, paid_at)
    values (settlement_group.paid_by, settlement_group.total_amount, settlement_group.currency, settlement_group.method, settlement_group.paid_at)
    returning id into new_transaction;
    update public.settlements
    set transaction_id = new_transaction
    where expense_id = settlement_group.expense_id and transaction_id is null;
  end loop;
end $$;
