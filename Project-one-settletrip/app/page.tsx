"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, MessageCircle, Plus, ReceiptText, WalletCards } from "lucide-react";
import { GuestNotice } from "@/components/guest-notice";
import { SiteNavigation } from "@/components/site-navigation";
import { TripSelector } from "@/components/trip-selector";
import { guestExpenses, guestTrips } from "@/lib/guest-storage";
import dashboardStyles from "./dashboard.module.css";

type Expense = { id: string; title: string; category: string; amount: number; currency: string; expense_date: string; expense_at?: string; status: string; trip_id: string };
type Trip = { id: string; name: string; currency: string; start_date: string; end_date: string | null };
type Dash = { trips: Trip[]; expenses: Expense[]; total: number; pending: number };

function formatExpenseDateTime(expense: Expense) {
  const value = expense.expense_at || expense.expense_date;
  const date = new Date(value.includes("T") ? value : `${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function expenseTimestamp(expense: Expense) {
  const value = expense.expense_at || expense.expense_date;
  const date = new Date(value.includes("T") ? value : `${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export default function Home() {
  const [dashboard, setDashboard] = useState<Dash>({ trips: [], expenses: [], total: 0, pending: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    function loadGuest() {
      const trips = guestTrips.all() as Trip[];
      const expenses = (guestExpenses.all() as Expense[]).sort((a, b) => expenseTimestamp(b) - expenseTimestamp(a));
      const selected = localStorage.getItem("settletrip-selected-trip") || "";
      const visibleTrips = selected ? trips.filter((trip) => trip.id === selected) : trips;
      const visibleExpenses = selected ? expenses.filter((expense) => expense.trip_id === selected) : expenses;
      setDashboard({
        trips: visibleTrips,
        expenses: visibleExpenses.slice(0, 8),
        total: visibleExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
        pending: visibleExpenses.filter((expense) => expense.status === "pending").reduce((sum, expense) => sum + Number(expense.amount), 0),
      });
    }

    fetch("/api/dashboard").then(async (response) => {
      const result = await response.json();
      if (response.ok) setDashboard(result.data);
      else if (response.status === 401) loadGuest();
      else setError(result.error || "Unable to load dashboard");
    }).catch(loadGuest);
  }, []);

  const currency = dashboard.trips[0]?.currency || "";

  return (
    <div className="site-shell">
      <SiteNavigation />
      <main className="site-shell-content">
        <GuestNotice />
        <div className="content-wrap" style={{ paddingTop: "8px" }}>
          <div className="page-heading">
            <div className="heading-actions">
              <Link className="secondary-button" href="/assistant?from=/"><MessageCircle size={17} />Ask AI</Link>
              <Link className="primary-button" href="/expenses"><Plus size={18} />Add expense</Link>
            </div>
          </div>
          <TripSelector />
          {error && <div className="notice error">{error}</div>}
          <div className={`stat-grid ${dashboardStyles.twoColumnStats}`}>
            <article className="stat-card"><div className="stat-icon coral"><WalletCards size={18} /></div><div><span>Total spent</span><strong>{currency} {dashboard.total.toLocaleString()}</strong><small>{dashboard.expenses.length} recorded expense{dashboard.expenses.length === 1 ? "" : "s"}</small></div></article>
            <article className="stat-card"><div className="stat-icon amber"><ReceiptText size={18} /></div><div><span>Pending</span><strong>{currency} {dashboard.pending.toLocaleString()}</strong><small>Awaiting settlement</small></div></article>
            <article className="stat-card"><div className="stat-icon blue"><MapPin size={18} /></div><div><span>Trips</span><strong>{dashboard.trips.length}</strong><small>In your workspace</small></div></article>
          </div>
          <section className="panel">
            <div className="panel-heading"><div><h2>Recent expenses</h2><p>Live records from your workspace</p></div><Link className="text-button" href="/expenses">View all <ArrowUpRight size={15} /></Link></div>
            {dashboard.expenses.length ? <div className="expense-list">{dashboard.expenses.map((expense) => <div className="expense-row" key={expense.id}><div className="expense-symbol"><ReceiptText size={17} /></div><div className="expense-main"><strong>{expense.title}</strong><span>{expense.category} · {formatExpenseDateTime(expense)}</span></div><div className="expense-amount"><strong>{expense.currency} {Number(expense.amount).toLocaleString()}</strong><span className={`status ${expense.status}`}>{expense.status}</span></div></div>)}</div> : <div className="empty-state compact"><ReceiptText size={26} /><h2>No expenses yet</h2><p>Add an expense to see live spending here.</p><Link className="secondary-button" href="/expenses"><Plus size={16} />Add expense</Link></div>}
          </section>
        </div>
      </main>
    </div>
  );
}
