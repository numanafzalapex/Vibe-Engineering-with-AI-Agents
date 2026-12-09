"use client";

import { FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { KanbanBoard } from "@/components/KanbanBoard";

export function AuthGate({ today }: { today: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signUp, setSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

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
    const result = signUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setMessage(result.error.message);
    else if (signUp) setMessage("Check your email to confirm your account.");
  }

  if (loading) return <main className="flex min-h-screen items-center justify-center">Loading...</main>;
  if (user) {
    return (
      <KanbanBoard today={today} userEmail={user.email ?? ""} userId={user.id} onSignOut={() => supabase.auth.signOut()} />
    );
  }
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="kanban-surface w-full max-w-md space-y-5 rounded-2xl p-8">
        <div><h1 className="text-2xl font-bold">{signUp ? "Create account" : "Sign in"}</h1><p className="mt-1 text-sm text-[var(--text-secondary)]">Access your Kanban workspace.</p></div>
        <label className="block text-sm font-semibold">Email<input className="mt-2 w-full rounded-lg border p-3" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block text-sm font-semibold">Password<input className="mt-2 w-full rounded-lg border p-3" type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
        <button className="w-full rounded-lg bg-[var(--accent)] p-3 font-semibold text-white" type="submit">{signUp ? "Create account" : "Sign in"}</button>
        <button type="button" className="w-full text-sm underline" onClick={() => { setSignUp(!signUp); setMessage(""); }}>{signUp ? "Already have an account? Sign in" : "Need an account? Sign up"}</button>
      </form>
    </main>
  );
}
