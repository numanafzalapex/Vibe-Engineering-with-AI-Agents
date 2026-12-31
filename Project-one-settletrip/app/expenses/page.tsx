"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CalendarDays, CheckCircle2, ChevronDown, Clock, List, Pencil, Plus, ReceiptText, Trash2 } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { ExpenseCalendar } from "@/components/expense-calendar";
import { guestExpenses, guestTrips } from "@/lib/guest-storage";
import { formatReportDateTime, timestamp } from "@/lib/date-format";
import styles from "./expenses.module.css";

type Expense = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  status: string;
  expense_date: string;
  expense_at?: string;
  recorded_at?: string;
  trip_id: string;
  cleared_at?: string | null;
  cleared_by?: string | null;
  cleared_profile?: { full_name: string } | { full_name: string }[] | null;
};

type Trip = { id: string; name: string; currency: string };
type ExpenseView = "list" | "calendar";

const VIEW_KEY = "settletrip-expenses-view";

const now = () => {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripId, setTripId] = useState("");
  const [view, setView] = useState<ExpenseView>("list");
  const [expandedExpense, setExpandedExpense] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [form, setForm] = useState({ title: "", category: "general", expense_at: now(), recorded_at: "", amount: "", currency: "USD", trip_id: "" });

  const load = async () => {
    try {
      const tripsResponse = await fetch("/api/trips");
      const tripsPayload = await tripsResponse.json().catch(() => ({}));
      const availableTrips: Trip[] = tripsResponse.ok ? tripsPayload.data || [] : guestTrips.all() as Trip[];
      const savedTrip = localStorage.getItem("settletrip-selected-trip") || "";
      const selectedTrip = availableTrips.some((trip) => trip.id === savedTrip) ? savedTrip : availableTrips[0]?.id || "";
      setTrips(availableTrips);
      setTripId(selectedTrip);

      const expensesResponse = await fetch(selectedTrip ? `/api/expenses?trip_id=${encodeURIComponent(selectedTrip)}` : "/api/expenses");
      const expensesPayload = await expensesResponse.json().catch(() => ({}));
      const loadedExpenses = expensesResponse.ok ? expensesPayload.data || [] : guestExpenses.all().filter((expense) => !selectedTrip || expense.trip_id === selectedTrip) as Expense[];
      setExpenses([...loadedExpenses].sort((a, b) => timestamp(b.expense_at || b.recorded_at || b.expense_date) - timestamp(a.expense_at || a.recorded_at || a.expense_date)));

      if (!editing && !form.trip_id) {
        const selected = availableTrips.find((trip) => trip.id === selectedTrip);
        setForm((current) => ({ ...current, trip_id: selectedTrip, currency: selected?.currency || current.currency }));
      }
    } catch {
      const availableTrips = guestTrips.all() as Trip[];
      const savedTrip = localStorage.getItem("settletrip-selected-trip") || "";
      const selectedTrip = availableTrips.some((trip) => trip.id === savedTrip) ? savedTrip : availableTrips[0]?.id || "";
      setTrips(availableTrips);
      setTripId(selectedTrip);
      setExpenses((guestExpenses.all().filter((expense) => !selectedTrip || expense.trip_id === selectedTrip) as Expense[]).sort((a, b) => timestamp(b.expense_at || b.recorded_at || b.expense_date) - timestamp(a.expense_at || a.recorded_at || a.expense_date)));
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    if (saved === "list" || saved === "calendar") setView(saved);
    void load();
  }, []);

  const activeTrip = trips.find((trip) => trip.id === tripId);

  function changeView(nextView: ExpenseView) {
    setView(nextView);
    localStorage.setItem(VIEW_KEY, nextView);
  }

  function toggleExpense(expenseId: string) {
    setExpandedExpense((current) => current === expenseId ? null : expenseId);
  }

  function clearedBy(expense: Expense) {
    const profile = Array.isArray(expense.cleared_profile) ? expense.cleared_profile[0] : expense.cleared_profile;
    return profile?.full_name || expense.cleared_by || "Signed-in user";
  }

  function edit(expense: Expense) {
    if (expense.status === "cleared") {
      setMessage({ type: "error", text: "Cleared expenses cannot be edited." });
      return;
    }
    setEditing(expense.id);
    setForm({ title: expense.title, category: expense.category, expense_at: expense.expense_at?.slice(0, 16) || `${expense.expense_date}T00:00`, recorded_at: expense.recorded_at || "", amount: String(expense.amount), currency: expense.currency, trip_id: expense.trip_id });
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setEditing(null);
    setForm((current) => ({ ...current, title: "", amount: "", expense_at: now(), recorded_at: "", trip_id: tripId, currency: activeTrip?.currency || current.currency }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing && !tripId) {
      setMessage({ type: "error", text: "Select or create a trip before adding an expense." });
      return;
    }
    const payload = { ...form, trip_id: editing ? form.trip_id : tripId, expense_date: form.expense_at.slice(0, 10), expense_at: new Date(form.expense_at).toISOString(), ...(editing ? { id: editing } : {}) };
    const response = await fetch("/api/expenses", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));

    if (response.status === 401) {
      if (editing) guestExpenses.update(editing, { ...form, expense_date: form.expense_at.slice(0, 10), expense_at: payload.expense_at, amount: Number(form.amount) });
      else guestExpenses.add({ ...payload, amount: Number(form.amount) });
      setMessage({ type: "success", text: "Expense saved on this device." });
      close();
      void load();
      return;
    }
    if (!response.ok) {
      setMessage({ type: "error", text: [result.error, result.resolution].filter(Boolean).join(" ") });
      return;
    }
    setMessage({ type: "success", text: editing ? "Expense updated successfully." : "Expense saved successfully." });
    close();
    void load();
  }

  async function remove(expense: Expense) {
    if (expense.status === "cleared") {
      setMessage({ type: "error", text: "Cleared expenses cannot be deleted." });
      return;
    }
    if (!confirm("Delete this expense?")) return;
    const response = await fetch(`/api/expenses?id=${expense.id}`, { method: "DELETE" });
    if (response.status === 401) guestExpenses.remove(expense.id);
    else if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      setMessage({ type: "error", text: [result.error, result.resolution].filter(Boolean).join(" ") });
      return;
    }
    setMessage({ type: "success", text: "Expense deleted successfully." });
    void load();
  }

  return (
    <AppPage title="Expenses" description="Create, update, and manage expenses for the selected trip.">
      <div className={styles.toolbar}>
        <button className="primary-button" onClick={() => { setEditing(null); setForm((current) => ({ ...current, trip_id: tripId, currency: activeTrip?.currency || current.currency, expense_at: now(), recorded_at: "" })); setOpen(!open); }}><Plus size={17} /> Add expense</button>
        <div className={styles.viewToggle} role="group" aria-label="Expense view">
          <button type="button" className={`${styles.viewButton} ${view === "list" ? styles.viewButtonActive : ""}`} onClick={() => changeView("list")} aria-pressed={view === "list"}><List size={15} />List</button>
          <button type="button" className={`${styles.viewButton} ${view === "calendar" ? styles.viewButtonActive : ""}`} onClick={() => changeView("calendar")} aria-pressed={view === "calendar"}><CalendarDays size={15} />Calendar</button>
        </div>
      </div>

      {message.text && <div className={`notice ${message.type}`}>{message.text}</div>}
      {open && <form className="form-card" onSubmit={save}>
        <h2>{editing ? "Edit expense" : "Add an expense"}</h2>
        <div className="selected-trip-context">Trip: <strong>{activeTrip?.name || "No trip selected"}</strong>{!editing && <small>Inherited from the global trip selector</small>}</div>
        <div className="form-grid">
          <label>What was it?<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label>Amount<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
          <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>general</option><option>food</option><option>transport</option><option>stay</option><option>work</option></select></label>
          <label>Expense date &amp; time<input required type="datetime-local" value={form.expense_at} onChange={(event) => setForm({ ...form, expense_at: event.target.value })} /><small className="field-help">This is when the expense happened and controls the calendar date.</small></label>
        </div>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={close}>Cancel</button><button className="primary-button">{editing ? "Update expense" : "Save expense"}</button></div>
      </form>}

      {view === "list" ? <div className={`table-card ${styles.expensesTable}`}>
        <div className={styles.expensesTableHead}><span>Expense</span><span>Trip</span><span>Expense / recorded / cleared</span><span>Amount</span><span>Status</span></div>
        {expenses.length ? expenses.map((expense) => <div className={`${styles.expensesTableRow} ${expandedExpense === expense.id ? styles.expanded : ""}`} key={expense.id}>
          <button type="button" className={styles.mobileExpenseSummary} onClick={() => toggleExpense(expense.id)} aria-expanded={expandedExpense === expense.id}>
            <span><strong>{expense.title}</strong><small>{expense.category}</small></span>
            <b>{expense.currency} {Number(expense.amount).toLocaleString()}</b>
            <span className={`status ${expense.status}`}>{expense.status}</span>
            <ChevronDown size={16} />
          </button>
          <strong className={styles.expenseName}><ReceiptText size={16} /><span>{expense.title}<small>{expense.category}</small></span></strong>
          <span className={styles.tripCell}><small>Trip</small>{trips.find((trip) => trip.id === expense.trip_id)?.name || "Unknown trip"}</span>
            <span className={`expense-time-cell ${styles.timeCell}`}>
            <span className="expense-time-line expense-date-time"><CalendarClock size={14} /><span><small>Expense date &amp; time</small><time>{formatReportDateTime(expense.expense_at || expense.expense_date)}</time></span></span>
            <span className="expense-time-line recorded-time"><Clock size={14} /><span><small>Recorded</small><time>{formatReportDateTime(expense.recorded_at || expense.expense_date)}</time></span></span>
            {expense.status === "cleared" && <span className="expense-time-line cleared-time"><CheckCircle2 size={14} /><span><small>Cleared</small><time>{formatReportDateTime(expense.cleared_at)}</time><em>by {clearedBy(expense)}</em></span></span>}
          </span>
          <b className={styles.amountCell}><small>Amount</small>{expense.currency} {Number(expense.amount).toLocaleString()}</b>
          <span className={styles.statusCell}><small className={styles.mobileLabel}>Status</small><span className={`status ${expense.status}`}>{expense.status}</span>{expense.status !== "cleared" && <><button className="row-action" onClick={() => edit(expense)} aria-label={`Edit ${expense.title}`}><Pencil size={13} /></button><button className="row-action" onClick={() => void remove(expense)} aria-label={`Delete ${expense.title}`}><Trash2 size={13} /></button></>}</span>
          <span className={styles.mobileActions}>{expense.status !== "cleared" && <><button className="row-action" onClick={() => edit(expense)} aria-label={`Edit ${expense.title}`}><Pencil size={13} /> Edit</button><button className="row-action" onClick={() => void remove(expense)} aria-label={`Delete ${expense.title}`}><Trash2 size={13} /> Delete</button></>}</span>
        </div>) : <div className="empty-state compact"><ReceiptText size={26} /><h2>No expenses yet</h2><p>Add an expense to see it here.</p></div>}
      </div> : <ExpenseCalendar expenses={expenses} className={styles.responsiveCalendar} />}
    </AppPage>
  );
}
