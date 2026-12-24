import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const tripId = new URL(request.url).searchParams.get("trip_id");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  let query = supabase.from("expenses").select("*").order("expense_date", { ascending: false });
  if (tripId) query = query.eq("trip_id", tripId);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const fields = ["title", "expense_date", "amount", "trip_id"];
  const missing = fields.filter((field) => !body?.[field]);
  if (missing.length) return NextResponse.json({ error: `Missing fields: ${missing.join(", ")}` }, { status: 400 });
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "amount must be greater than zero" }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data, error } = await supabase.from("expenses").insert({ title: body.title, expense_date: body.expense_date, amount, paid_by: user.id, created_by: user.id, trip_id: body.trip_id, category: body.category || "general", currency: body.currency || "USD", split_type: body.split_type || "equal", notes: body.notes || null }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
