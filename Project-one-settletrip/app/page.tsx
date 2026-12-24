"use client";
import { ArrowUpRight, Bell, Bot, CalendarDays, Check, ChevronDown, CircleDollarSign, CloudSun, Compass, CreditCard, Home as HomeIcon, MapPin, Moon, Plus, ReceiptText, SlidersHorizontal, Sparkles, Sun, Users, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";

const expenses = [
  { title: "Dinner at Monal", category: "Food & drinks", date: "Today", amount: "$84.00", payer: "You", status: "Pending" },
  { title: "Ride to airport", category: "Transport", date: "Yesterday", amount: "$32.50", payer: "Ayesha", status: "Cleared" },
  { title: "Apartment booking", category: "Stay", date: "Jun 14", amount: "$420.00", payer: "You", status: "Pending" },
];

function NavItem({ icon, label, active = false, href = "#" }: { icon: React.ReactNode; label: string; active?: boolean; href?: string }) {
  return <Link className={`nav-item${active ? " active" : ""}`} href={href}><span>{icon}</span>{label}</Link>;
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  function toggle() { const next = dark ? "light" : "dark"; document.documentElement.dataset.theme = next; localStorage.setItem("settletrip-theme", next); setDark(!dark); }
  return <button className="theme-toggle" onClick={toggle} aria-label={`Switch to ${dark ? "light" : "dark"} mode`}>{dark ? <Moon size={15} /> : <Sun size={15} />}<span>{dark ? "Dark" : "Light"}</span></button>;
}

function SignOutButton() {
  async function signOut() { const { createClient } = await import("@/lib/supabase/client"); await createClient().auth.signOut(); location.assign("/login"); }
  return <button className="signout-button" onClick={signOut}>Sign out</button>;
}

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  async function signOut() { const { createClient } = await import("@/lib/supabase/client"); await createClient().auth.signOut(); location.assign("/login"); }
  return <div className="profile-menu"><button className="avatar avatar-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open profile menu">NA</button>{open && <div className="profile-dropdown"><strong>Numan Afzal</strong><small>Signed in</small><button onClick={signOut}>Sign out</button></div>}</div>;
}

export default function Home() {
  const [dashboard, setDashboard] = useState<{trips:{id:string;name:string;currency:string}[];expenses:{id:string;title:string;category:string;amount:number;currency:string;expense_date:string;status:string}[];total:number;pending:number}>({trips:[],expenses:[],total:0,pending:0});
  useEffect(() => { fetch("/api/dashboard").then(r => r.json()).then(x => x.data && setDashboard(x.data)); }, []);
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">S</span><span>SettleTrip</span></div>
      <div className="workspace"><span className="avatar">NA</span><div><strong>Numan’s workspace</strong><small>Personal account</small></div><ChevronDown size={15} /></div>
      <nav><p className="nav-label">Workspace</p><NavItem active icon={<WalletCards size={18} />} label="Dashboard" href="/" /><NavItem icon={<MapPin size={18} />} label="Trips" href="/trips" /><NavItem icon={<ReceiptText size={18} />} label="Expenses" href="/expenses" /><NavItem icon={<CircleDollarSign size={18} />} label="Settle up" href="/settle" /><NavItem icon={<Users size={18} />} label="People" href="/users" /><NavItem icon={<Bot size={18} />} label="Assistant" href="/assistant" /></nav>
      <div className="sidebar-footer"><div className="help-card"><strong>Need a hand?</strong><p>Ask the SettleTrip assistant about your balances.</p><Link href="/assistant">Open assistant <ArrowUpRight size={14} /></Link></div><small>SettleTrip v0.1 · Connected workspace</small></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark">S</span>SettleTrip</div><div className="topbar-actions"><ThemeToggle /><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><ProfileMenu /></div></header>
      <div className="content-wrap"><section className="live-summary"><strong>{dashboard.trips[0]?.name || "Your SettleTrip workspace"}</strong><span>{dashboard.total.toLocaleString()} total spent · {dashboard.pending.toLocaleString()} pending · {dashboard.expenses.length} recent expenses</span><Link href="/expenses">View live expenses <ArrowUpRight size={14}/></Link></section>
        <div className="page-heading"><div><p className="eyebrow">Tuesday, June 17, 2025 · Hunza, Pakistan</p><h1>Make room for the good stuff.</h1><p className="subheading">Your trip, your people, your shared moments — beautifully in sync.</p></div><div className="heading-actions"><Link className="primary-button" href="/expenses"><Plus size={18} /> Add expense</Link></div></div>
        <section className="travel-hero"><div className="hero-copy"><span className="hero-kicker"><Sparkles size={14} /> A little escape, well planned</span><h2>Hunza getaway</h2><p>Seven days of mountain air, good food, and stories worth sharing.</p><div className="hero-meta"><span><CalendarDays size={15} /> Jun 14 – Jun 21</span><span><Users size={15} /> 4 travelers</span><span><CreditCard size={15} /> PKR</span></div><Link className="hero-button" href="/trips">Explore trip <ArrowUpRight size={16} /></Link></div><div className="mountain-art" aria-label="Illustration of a mountain trip"><div className="sun-disc" /><div className="cloud cloud-one"><CloudSun size={25} /></div><div className="mountain mountain-back" /><div className="mountain mountain-front" /><div className="lake" /><div className="cabin"><span /></div></div></section>
        <section className="trip-selector"><div className="trip-icon"><MapPin size={20} /></div><div className="trip-info"><span>ACTIVE TRIP</span><strong>Hunza getaway</strong><small>Jun 14 – Jun 21, 2025 · PKR</small></div><button className="trip-switcher">Switch trip <ChevronDown size={16} /></button></section>
        <div className="stat-grid"><article className="stat-card"><div className="stat-icon coral"><WalletCards size={18} /></div><div><span>Total spent</span><strong>PKR 86,450</strong><small>Across 8 expenses</small></div></article><article className="stat-card"><div className="stat-icon blue"><CircleDollarSign size={18} /></div><div><span>You are owed</span><strong className="positive">PKR 12,680</strong><small>From 2 people</small></div></article><article className="stat-card"><div className="stat-icon amber"><ReceiptText size={18} /></div><div><span>Pending</span><strong>PKR 18,200</strong><small>Needs settling</small></div></article></div>
        <div className="dashboard-grid"><section className="panel expenses-panel"><div className="panel-heading"><div><h2>Recent expenses</h2><p>Latest activity in this trip</p></div><button className="text-button">View all <ArrowUpRight size={15} /></button></div><div className="filters"><button className="filter-button"><CalendarDays size={15} /> This trip <ChevronDown size={14} /></button><button className="filter-button"><SlidersHorizontal size={15} /> All statuses <ChevronDown size={14} /></button></div><div className="expense-list">{expenses.map((expense) => <div className="expense-row" key={expense.title}><div className="expense-symbol"><ReceiptText size={17} /></div><div className="expense-main"><strong>{expense.title}</strong><span>{expense.category} · {expense.date}</span></div><div className="expense-payer"><span>Paid by</span><strong>{expense.payer}</strong></div><div className="expense-amount"><strong>{expense.amount}</strong><span className={`status ${expense.status.toLowerCase()}`}>{expense.status === "Cleared" && <Check size={12} />}{expense.status}</span></div></div>)}</div><button className="add-row"><Plus size={16} /> Add another expense</button></section><section className="panel balances-panel"><div className="panel-heading"><div><h2>Balances</h2><p>Who owes whom</p></div><button className="text-button">Details <ArrowUpRight size={15} /></button></div><div className="balance-total"><span>Overall balance</span><strong className="positive">+ PKR 12,680</strong><small>You are owed</small></div><div className="person-row"><span className="avatar green">AS</span><div><strong>Ayesha Siddiqui</strong><small>Owes you</small></div><b className="positive">+ PKR 8,450</b></div><div className="person-row"><span className="avatar purple">HM</span><div><strong>Hamza Malik</strong><small>Owes you</small></div><b className="positive">+ PKR 4,230</b></div><button className="secondary-button">Settle up balances <ArrowUpRight size={15} /></button></section></div>
        <section className="assistant-banner" id="assistant"><div className="assistant-icon"><Bot size={23} /></div><div><strong>Need to log something quickly?</strong><p>Tell the assistant what you paid, like “I paid 2,400 for dinner with Ayesha and Hamza.”</p></div><button className="secondary-button">Open assistant <ArrowUpRight size={15} /></button></section>
      </div>
    </main>
    <nav className="bottom-nav"><NavItem active icon={<HomeIcon size={19} />} label="Home" href="/" /><NavItem icon={<Compass size={19} />} label="Trips" href="/trips" /><NavItem icon={<Plus size={22} />} label="Add" href="/expenses" /><NavItem icon={<Bot size={19} />} label="AI" href="/assistant" /><NavItem icon={<CircleDollarSign size={19} />} label="Settle" href="/settle" /></nav>
  </div>;
}
