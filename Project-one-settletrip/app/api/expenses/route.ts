import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const tripId = new URL(request.url).searchParams.get("trip_id") || request.headers.get("cookie")?.match(/settletrip-selected-trip=([^;]+)/)?.[1] || null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  let query = supabase.from("expenses").select("*, cleared_profile:profiles!expenses_cleared_by_fkey(full_name)").order("expense_at", { ascending: false, nullsFirst: false }).order("recorded_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false });
  if (tripId) query = query.eq("trip_id", tripId);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const fields = ["title", "amount", "trip_id"];
  const missing = fields.filter((field) => !body?.[field]);
  if (missing.length) return NextResponse.json({ error: `Please complete the required fields: ${missing.join(", ")}.`, resolution: "Choose a trip from the global Trip selector before saving; every expense must belong to a trip.", developer: { code: "VALIDATION_MISSING_FIELDS", fields: missing } }, { status: 400 });
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "amount must be greater than zero" }, { status: 400 });
  const expenseAt = body.expense_at || body.expense_date || new Date().toISOString();
  const expenseDate = body.expense_date || new Date(expenseAt).toISOString().slice(0, 10);
  const recordedAt = new Date().toISOString();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data, error } = await supabase.from("expenses").insert({ title: body.title, expense_date: expenseDate, expense_at: expenseAt, recorded_at: recordedAt, amount, paid_by: user.id, created_by: user.id, trip_id: body.trip_id, category: body.category || "general", currency: body.currency || "USD", split_type: body.split_type || "equal", notes: body.notes || null }).select().single();
  if (error) {
    if (error.code === "23502" && error.message.includes("trip_id")) return NextResponse.json({ error: "This expense needs a trip before it can be saved.", resolution: "Choose a trip from the global Trip selector, then save the expense again.", developer: { code: error.code, database: "expenses.trip_id is NOT NULL", detail: error.message } }, { status: 400 });
    if (error.code === "23503" && error.message.includes("trip")) return NextResponse.json({ error: "The selected trip is no longer available.", resolution: "Choose an existing trip and try again.", developer: { code: error.code, detail: error.message } }, { status: 400 });
    return NextResponse.json({ error: "We could not save this expense.", resolution: "Check the form and try again. If the problem continues, share the developer diagnostic with support.", developer: { code: error.code, detail: error.message } }, { status: 500 });
  }
  if (data && body.split_type !== "personal") {
    const { data: members } = await supabase.from("trip_members").select("profile_id").eq("trip_id", body.trip_id);
    const ids = Array.from(new Set([user.id, ...(members || []).map((member) => member.profile_id)]));
    const base = Math.floor((amount * 100) / ids.length) / 100;
    const remainder = Math.round((amount * 100) - base * 100 * ids.length);
    const splits = ids.map((profile_id, index) => ({ expense_id: data.id, profile_id, share_amount: base + (index === 0 ? remainder / 100 : 0) }));
    const { error: splitError } = await supabase.from("expense_splits").insert(splits);
    if (splitError) return NextResponse.json({ error: splitError.message }, { status: 500 });
  }
  return NextResponse.json({ data }, { status: 201 });
}

export async function PUT(request: Request) {
  const body = await request.json();
  if (!body?.id || !body?.title || !body?.amount || !body?.trip_id) return NextResponse.json({ error: "Title, recorded date and time, amount, and trip are required." }, { status: 400 });
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "Amount must be greater than zero." }, { status: 400 });
  const expenseAt = body.expense_at || body.expense_date || new Date().toISOString();
  const expenseDate = body.expense_date || new Date(expenseAt).toISOString().slice(0, 10);
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data: existing } = await supabase.from("expenses").select("status").eq("id", body.id).eq("created_by", user.id).single();
  if (existing?.status === "cleared") return NextResponse.json({ error: "Cleared expenses cannot be edited.", resolution: "Create a correcting expense instead." }, { status: 409 });
  const { data, error } = await supabase.from("expenses").update({ title: body.title, expense_date: expenseDate, expense_at: expenseAt, amount, trip_id: body.trip_id, category: body.category || "general", currency: body.currency || "USD", notes: body.notes || null }).eq("id", body.id).eq("created_by", user.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 }); return NextResponse.json({ data });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id"); if (!id) return NextResponse.json({ error: "Expense id is required." }, { status: 400 });
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data: existing } = await supabase.from("expenses").select("status").eq("id", id).eq("created_by", user.id).single();
  if (existing?.status === "cleared") return NextResponse.json({ error: "Cleared expenses cannot be deleted.", resolution: "Keep the cleared record for settlement history." }, { status: 409 });
  const { error } = await supabase.from("expenses").delete().eq("id", id).eq("created_by", user.id); if (error) return NextResponse.json({ error: error.message }, { status: 500 }); return NextResponse.json({ success: true, message: "Expense deleted successfully." });
}
