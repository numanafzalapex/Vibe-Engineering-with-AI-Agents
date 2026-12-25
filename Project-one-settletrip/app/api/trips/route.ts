import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data, error } = await supabase.from("trips").select("*").order("start_date", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const required = ["name", "start_date"];
  const missing = required.filter((field) => !body?.[field]);
  if (missing.length) return NextResponse.json({ error: `Missing fields: ${missing.join(", ")}` }, { status: 400 });
  if (body.end_date && body.end_date < body.start_date) return NextResponse.json({ error: "end_date must be on or after start_date" }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { error: profileError } = await supabase.from("profiles").upsert({ id: user.id, full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "SettleTrip user", email: user.email ?? null }, { onConflict: "id" });
  if (profileError) return NextResponse.json({ error: `Profile setup failed: ${profileError.message}` }, { status: 500 });
  const { data, error } = await supabase.from("trips").insert({ name: body.name, description: body.description ?? null, origin: body.origin ?? null, destination: body.destination ?? null, currency: body.currency ?? "USD", start_date: body.start_date, end_date: body.end_date || null, created_by: user.id }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}

export async function PUT(request: Request) {
  const body = await request.json();
  if (!body?.id || !body?.name || !body?.start_date) return NextResponse.json({ error: "id, name, and start_date are required" }, { status: 400 });
  if (body.end_date && body.end_date < body.start_date) return NextResponse.json({ error: "end_date must be on or after start_date" }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { data, error } = await supabase.from("trips").update({ name: body.name, origin: body.origin ?? null, destination: body.destination ?? null, currency: body.currency ?? "USD", start_date: body.start_date, end_date: body.end_date || null }).eq("id", body.id).eq("created_by", user.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { error } = await supabase.from("trips").delete().eq("id", id).eq("created_by", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, message: "Trip deleted successfully" });
}
