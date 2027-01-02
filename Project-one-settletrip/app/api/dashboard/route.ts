import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const selectedTrip = url.searchParams.get("trip_id") || request.headers.get("cookie")?.match(/settletrip-selected-trip=([^;]+)/)?.[1] || "";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  let tripsQuery = supabase.from("trips").select("id,name,currency,start_date,end_date,status").order("start_date", { ascending: false });
  let expensesQuery = supabase.from("expenses").select("id,title,category,amount,currency,expense_date,expense_at,status,trip_id,created_at").order("expense_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).limit(8);
  if (selectedTrip) {
    tripsQuery = tripsQuery.eq("id", selectedTrip);
    expensesQuery = expensesQuery.eq("trip_id", selectedTrip);
  }

  const [{ data: trips, error: tripError }, { data: expenses, error: expenseError }] = await Promise.all([tripsQuery, expensesQuery]);
  if (tripError || expenseError) return NextResponse.json({ error: (tripError || expenseError)?.message }, { status: 500 });
  const total = (expenses || []).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const pending = (expenses || []).filter((expense) => expense.status === "pending").reduce((sum, expense) => sum + Number(expense.amount), 0);
  return NextResponse.json({ data: { trips: trips || [], expenses: expenses || [], total, pending } });
}
