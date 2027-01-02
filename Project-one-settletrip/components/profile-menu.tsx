"use client";

import Link from "next/link";
import { useState } from "react";
import { LogIn, LogOut, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthSession } from "@/components/auth-session";
import { ThemeToggle } from "@/components/theme-toggle";

function displayName(user: ReturnType<typeof useAuthSession>["user"]) {
  return user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Guest";
}

function initials(name: string) {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "G";
}

export function ProfileMenu() {
  const { user, loading } = useAuthSession();
  const [open, setOpen] = useState(false);
  const name = user ? displayName(user) : "Guest";
  const avatarUrl = typeof user?.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : "";

  async function signOut() {
    await createClient().auth.signOut();
    location.assign("/");
  }

  return <div className="profile-menu"><button className="avatar avatar-button" onClick={() => setOpen(!open)} aria-label="Open profile menu">{loading ? "…" : avatarUrl ? <img className="profile-avatar-image" src={avatarUrl} alt="" /> : initials(name)}</button>{open && <div className="profile-dropdown"><strong>{loading ? "Checking session…" : name}</strong>{user?.email && <small>{user.email}</small>}<ThemeToggle />{user ? <><Link href="/profile"><UserRound size={14} />Profile</Link><Link href="/settings"><UserRound size={14} />Settings</Link><button onClick={signOut}><LogOut size={14} />Sign out</button></> : <><Link href="/login"><LogIn size={14} />Sign in</Link><Link href="/signup"><UserRound size={14} />Sign up</Link></>}</div>}</div>;
}
