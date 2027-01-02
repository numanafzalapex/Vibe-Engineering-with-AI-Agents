"use client";

import Link from "next/link";
import { Check, Settings2, ShieldCheck } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { useAuthSession } from "@/components/auth-session";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SettingsPage() {
  const { user, loading } = useAuthSession();

  return <AppPage title="Settings" description="Control your SettleTrip experience and account preferences."><div className="settings-grid"><section className="panel settings-card"><Settings2 size={20} /><h2>Appearance</h2><p>Choose the theme that feels right. Your preference is remembered on this device.</p><ThemeToggle /></section><section className="panel settings-card"><ShieldCheck size={20} /><h2>Session &amp; privacy</h2><p>{loading ? "Checking your session…" : user ? "You are signed in. Your trips, expenses, participants, settlements, and payment history are protected by your account permissions." : "You are using Guest mode. Your data stays in this browser and is not shared with authenticated account data."}</p>{user ? <Link className="secondary-button" href="/profile"><Check size={15} />Manage profile</Link> : <Link className="secondary-button" href="/login">Sign in to sync history</Link>}</section></div></AppPage>;
}
