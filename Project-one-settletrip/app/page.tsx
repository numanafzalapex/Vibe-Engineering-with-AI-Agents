"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Bell, Bot, ChevronDown, CircleDollarSign, Home as HomeIcon, MapPin, MessageCircle, Moon, Plus, ReceiptText, Sun, Users, WalletCards } from "lucide-react";
import { GuestNotice } from "@/components/guest-notice";

type Expense = { id: string; title: string; category: string; amount: number; currency: string; expense_date: string; status: string };
type Trip = { id: string; name: string; currency: string; start_date: string; end_date: string | null };
type Dash = { trips: Trip[]; expenses: Expense[]; total: number; pending: number };

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("settletrip-theme", next);
    setDark(!dark);
  }

  return <button className="theme-toggle" onClick={toggle}>{dark ? <Moon size={15} /> : <Sun size={15} />}<span>{dark ? "Dark" : "Light"}</span></button>;
}

function ProfileMenu() {
  const [open, setOpen] = useState(false);

  async function signOut() {
    const { createClient } = await import("@/lib/supabase/client");
    await createClient().auth.signOut();
    location.assign("/login");
  }

  return <div className="profile-menu"><button className="avatar avatar-button" onClick={() => setOpen(!open)} aria-label="Open profile menu">ME</button>{open && <div className="profile-dropdown"><strong>Signed in</strong><ThemeToggle /><button onClick={signOut}>Sign out</button></div>}</div>;
}

function Nav({ children }: { children: React.ReactNode }) {
  return <div className="app-shell"><aside className="sidebar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SettleTrip</span></Link><nav><p className="nav-label">Workspace</p><Link className="nav-item active" href="/"><WalletCards size={18} />Dashboard</Link><Link className="nav-item" href="/trips"><MapPin size={18} />Trips</Link><Link className="nav-item" href="/expenses"><ReceiptText size={18} />Expenses</Link><Link className="nav-item" href="/settle"><CircleDollarSign size={18} />Settle up</Link><Link className="nav-item" href="/users"><Users size={18} />People</Link><Link className="nav-item" href="/assistant"><Bot size={18} />Assistant</Link></nav></aside><main className="main-content"><header className="topbar"><div className="mobile-brand"><span className="brand-mark">S</span>SettleTrip</div><div className="topbar-actions"><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><ProfileMenu /></div></header><GuestNotice />{children}</main><nav className="bottom-nav"><Link className="nav-item active" href="/"><HomeIcon size={19} />Home</Link><Link className="nav-item" href="/trips"><MapPin size={19} />Trips</Link><Link className="nav-item" href="/expenses"><Plus size={22} />Add</Link><Link className="nav-item" href="/assistant"><Bot size={19} />AI</Link><Link className="nav-item" href="/settle"><CircleDollarSign size={19} />Settle</Link></nav></div>;
}

export default function Home() {
  const [dashboard, setDashboard] = useState<Dash>({ trips: [], expenses: [], total: 0, pending: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard").then(async (response) => {
      const result = await response.json();
      if (response.ok) setDashboard(result.data);
      else setError(result.error || "Unable to load dashboard");
    }).catch(() => setError("Unable to load dashboard"));
  }, []);

  const currency = dashboard.trips[0]?.currency || "";

  return <Nav><div className="content-wrap"><div className="page-heading"><div><p className="eyebrow">Your workspace</p><h1>Dashboard</h1><p className="subheading">A live view of your trips and shared spending.</p></div><div className="heading-actions"><Link className="secondary-button" href="/assistant?from=/"><MessageCircle size={17} />Ask AI</Link><Link className="primary-button" href="/expenses"><Plus size={18} />Add expense</Link></div></div>{error && <div className="notice error">{error}</div>}<section className="trip-selector"><div className="trip-icon"><MapPin size={20} /></div><div className="trip-info"><span>ACTIVE TRIP</span><strong>{dashboard.trips[0]?.name || "No trips yet"}</strong><small>{dashboard.trips[0] ? `${dashboard.trips[0].start_date} – ${dashboard.trips[0].end_date || "Open-ended"} · ${currency}` : "Create a trip to start tracking expenses."}</small></div><Link className="trip-switcher" href="/trips">Manage trips <ChevronDown size={16} /></Link></section><div className="stat-grid"><article className="stat-card"><div className="stat-icon coral"><WalletCards size={18} /></div><div><span>Total spent</span><strong>{currency} {dashboard.total.toLocaleString()}</strong><small>{dashboard.expenses.length} recorded expense{dashboard.expenses.length === 1 ? "" : "s"}</small></div></article><article className="stat-card"><div className="stat-icon amber"><ReceiptText size={18} /></div><div><span>Pending</span><strong>{currency} {dashboard.pending.toLocaleString()}</strong><small>Awaiting settlement</small></div></article><article className="stat-card"><div className="stat-icon blue"><MapPin size={18} /></div><div><span>Trips</span><strong>{dashboard.trips.length}</strong><small>In your workspace</small></div></article></div><section className="panel"><div className="panel-heading"><div><h2>Recent expenses</h2><p>Live records from your workspace</p></div><Link className="text-button" href="/expenses">View all <ArrowUpRight size={15} /></Link></div>{dashboard.expenses.length ? <div className="expense-list">{dashboard.expenses.map((expense) => <div className="expense-row" key={expense.id}><div className="expense-symbol"><ReceiptText size={17} /></div><div className="expense-main"><strong>{expense.title}</strong><span>{expense.category} · {expense.expense_date}</span></div><div className="expense-amount"><strong>{expense.currency} {Number(expense.amount).toLocaleString()}</strong><span className={`status ${expense.status}`}>{expense.status}</span></div></div>)}</div> : <div className="empty-state compact"><ReceiptText size={26} /><h2>No expenses yet</h2><p>Add an expense to see live spending here.</p><Link className="secondary-button" href="/expenses"><Plus size={16} />Add expense</Link></div>}</section></div></Nav>;
}
