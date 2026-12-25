"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, UserRound } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { useAuthSession } from "@/components/auth-session";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const { user, loading } = useAuthSession();
  const [form, setForm] = useState({ full_name: "", phone: "", default_currency: "USD" });
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({ ...current, full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "" }));
    fetch("/api/profiles?me=true").then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      if (result.data) setForm({ full_name: result.data.full_name || "", phone: result.data.phone || "", default_currency: result.data.default_currency || "USD" });
    }).catch(() => undefined);
  }, [user]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage({ type: "error", text: result.error || "Profile could not be updated." });
      return;
    }
    await createClient().auth.updateUser({ data: { full_name: form.full_name } });
    setMessage({ type: "success", text: "Profile updated successfully." });
  }

  if (!loading && !user) return <AppPage title="Profile" description="Your SettleTrip account profile."><div className="settle-card"><UserRound size={30} /><h2>Guest profile</h2><p>Sign in to manage your account profile and keep your history across devices.</p><Link className="primary-button" href="/login">Sign in</Link></div></AppPage>;

  return <AppPage title="Profile" description="Manage your account information and identity."><div className="profile-page-grid"><section className="form-card profile-form-card"><div className="profile-heading"><span className="avatar profile-large-avatar">{form.full_name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "U"}</span><div><h2>{form.full_name || "Your profile"}</h2><p>{user?.email || "Loading account…"}</p></div></div>{message.text && <div className={`notice ${message.type}`}>{message.text}</div>}<form onSubmit={save}><div className="form-grid"><label>Full name<input required value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} /></label><label>Email<div className="profile-readonly"><Mail size={15} />{user?.email || "Loading…"}</div></label><label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Optional" /></label><label>Default currency<select value={form.default_currency} onChange={(event) => setForm({ ...form, default_currency: event.target.value })}><option>USD</option><option>EUR</option><option>GBP</option><option>PKR</option><option>AED</option><option>SAR</option><option>CAD</option><option>AUD</option><option>INR</option><option>JPY</option></select></label></div><button className="primary-button">Save profile</button></form></section><aside className="panel profile-account-card"><UserRound size={19} /><h2>Account details</h2><p>Your account is connected to SettleTrip authentication.</p><small>User ID</small><code>{user?.id || "Loading…"}</code><small>Account email</small><span>{user?.email || "Loading…"}</span><div className="profile-meta"><Phone size={14} /> Phone and currency are stored in your profile.</div></aside></div></AppPage>;
}
