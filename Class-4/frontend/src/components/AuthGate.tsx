"use client";

import { FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { AlertCircle, CheckCircle2, Columns3, Loader2 } from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import { supabase } from "@/lib/supabase";
import { KanbanBoard } from "@/components/KanbanBoard";

export function AuthGate({ today }: { today: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signUp, setSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);
    const result = signUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setMessage(result.error.message);
    else if (signUp) setMessage("Check your email to confirm your account.");
    setSubmitting(false);
  }

  if (loading) return <main className="flex min-h-screen items-center justify-center">Loading...</main>;
  if (user) {
    return (
      <KanbanBoard today={today} userEmail={user.email ?? ""} userId={user.id} onSignOut={() => supabase.auth.signOut()} />
    );
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-[var(--glow-2)] opacity-40 blur-3xl" />
      <form onSubmit={submit} className="kanban-surface relative w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-dialog)] p-6 shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--on-accent)] shadow-lg shadow-[var(--accent-soft)]">
            <Columns3 className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{BOARD_CONFIG.boardTitle}</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">{signUp ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{signUp ? "Set up your workspace access to get started." : "Sign in to continue to your delivery workspace."}</p>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-semibold text-[var(--text-primary)]">Email address
            <input className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm font-semibold text-[var(--text-primary)]">Password
            <input className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]" type="password" autoComplete={signUp ? "new-password" : "current-password"} placeholder="At least 6 characters" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        </div>

        {message && (
          <div role={signUp && !submitting ? "status" : "alert"} className={`mt-5 flex items-start gap-2.5 rounded-xl border p-3 text-sm leading-5 ${signUp && message.startsWith("Check") ? "border-[var(--green)] bg-[var(--green-soft)] text-[var(--green-ink)]" : "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]"}`}>
            {signUp && message.startsWith("Check") ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{message}</span>
          </div>
        )}

        <button className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 font-semibold text-[var(--on-accent)] shadow-lg shadow-[var(--accent-soft)] transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitting ? "Please wait..." : signUp ? "Create account" : "Sign in"}
        </button>
        <button type="button" className="mt-5 w-full text-sm font-semibold text-[var(--accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]" onClick={() => { setSignUp(!signUp); setMessage(""); }}>{signUp ? "Already have an account? Sign in" : "Need an account? Create one"}</button>
      </form>
    </main>
  );
}
