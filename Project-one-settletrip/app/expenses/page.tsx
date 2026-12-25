"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Pencil, Plus, ReceiptText, Trash2 } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { ExpenseCalendar } from "@/components/expense-calendar";
import { guestExpenses, guestTrips } from "@/lib/guest-storage";

type Expense = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  status: string;
  expense_date: string;
  recorded_at: string;
  trip_id: string;
  cleared_at?: string | null;
  cleared_profile?: { full_name: string } | { full_name: string }[] | null;
};

type Trip = { id: string; name: string; currency: string };

const now = () => {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripId, setTripId] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [form, setForm] = useState({
    title: "",
    category: "general",
    recorded_at: now(),
    amount: "",
    currency: "USD",
    trip_id: "",
  });

  const load = async () => {
    try {
      const tripsResponse = await fetch("/api/trips");
      const tripsPayload = await tripsResponse.json().catch(() => ({}));
      const availableTrips: Trip[] = tripsResponse.ok ? tripsPayload.data || [] : (guestTrips.all() as Trip[]);
      const savedTrip = localStorage.getItem("settletrip-selected-trip") || "";
      const selectedTrip = availableTrips.some((trip) => trip.id === savedTrip) ? savedTrip : availableTrips[0]?.id || "";

      setTrips(availableTrips);
      setTripId(selectedTrip);

      const expensesUrl = selectedTrip ? `/api/expenses?trip_id=${encodeURIComponent(selectedTrip)}` : "/api/expenses";
      const expensesResponse = await fetch(expensesUrl);
      const expensesPayload = await expensesResponse.json().catch(() => ({}));
      setExpenses(expensesResponse.ok ? expensesPayload.data || [] : (guestExpenses.all().filter((expense) => !selectedTrip || expense.trip_id === selectedTrip) as Expense[]));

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
      setExpenses(guestExpenses.all().filter((expense) => !selectedTrip || expense.trip_id === selectedTrip) as Expense[]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeTrip = trips.find((trip) => trip.id === tripId);

  function clearedBy(expense: Expense) {
    const profile = Array.isArray(expense.cleared_profile) ? expense.cleared_profile[0] : expense.cleared_profile;
    return profile?.full_name || "Signed-in user";
  }

  function edit(expense: Expense) {
    if (expense.status === "cleared") {
      setMessage({ type: "error", text: "Cleared expenses cannot be edited." });
      return;
    }
    setEditing(expense.id);
    setForm({
      title: expense.title,
      category: expense.category,
      recorded_at: expense.recorded_at?.slice(0, 16) || now(),
      amount: String(expense.amount),
      currency: expense.currency,
      trip_id: expense.trip_id,
    });
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setEditing(null);
    setForm((current) => ({ ...current, title: "", amount: "", recorded_at: now(), trip_id: tripId, currency: activeTrip?.currency || current.currency }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing && !tripId) {
      setMessage({ type: "error", text: "Select or create a trip before adding an expense." });
      return;
    }

    const payload = { ...form, trip_id: editing ? form.trip_id : tripId, expense_date: form.recorded_at.slice(0, 10), recorded_at: new Date(form.recorded_at).toISOString(), ...(editing ? { id: editing } : {}) };
    const response = await fetch("/api/expenses", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));

    if (response.status === 401) {
      if (editing) guestExpenses.update(editing, { ...form, expense_date: form.recorded_at.slice(0, 10), amount: Number(form.amount) });
      else guestExpenses.add({ ...payload, amount: Number(form.amount) });
      setMessage({ type: "success", text: "Expense saved on this device." });
      close();
      load();
      return;
    }
    if (!response.ok) {
      setMessage({ type: "error", text: [result.error, result.resolution].filter(Boolean).join(" ") });
      return;
    }

    setMessage({ type: "success", text: editing ? "Expense updated successfully." : "Expense saved successfully." });
    close();
    load();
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
    load();
  }

  return (
    <AppPage title="Expenses" description="Create, update, and manage expenses for the selected trip.">
      <div className="toolbar">
        <button className="primary-button" onClick={() => {
          setEditing(null);
          setForm((current) => ({ ...current, trip_id: tripId, currency: activeTrip?.currency || current.currency, recorded_at: now() }));
          setOpen(!open);
        }}>
          <Plus size={17} /> Add expense
        </button>
      </div>

      {message.text && <div className={`notice ${message.type}`}>{message.text}</div>}

      {open && <form className="form-card" onSubmit={save}>
        <h2>{editing ? "Edit expense" : "Add an expense"}</h2>
        <div className="selected-trip-context">
          Trip: <strong>{activeTrip?.name || "No trip selected"}</strong>
          {!editing && <small>Inherited from the global trip selector</small>}
        </div>
        <div className="form-grid">
          <label>What was it?<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label>Amount<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
          <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>general</option><option>food</option><option>transport</option><option>stay</option><option>work</option></select></label>
          <label>Recorded date &amp; time<input required type="datetime-local" value={form.recorded_at} onChange={(event) => setForm({ ...form, recorded_at: event.target.value })} /><small className="field-help">This date is used as the expense date.</small></label>
        </div>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={close}>Cancel</button><button className="primary-button">{editing ? "Update expense" : "Save expense"}</button></div>
      </form>}

      <div className="table-card">
        <div className="table-head"><span>Expense</span><span>Trip</span><span>Recorded / cleared</span><span>Amount</span><span>Status</span></div>
        {expenses.map((expense) => <div className="table-row" key={expense.id}>
          <strong><ReceiptText size={16} />{expense.title}<small>{expense.category}</small></strong>
          <span>{trips.find((trip) => trip.id === expense.trip_id)?.name || "Unknown trip"}</span>
          <span className="expense-time-cell">
            <span className="expense-time-line recorded-time"><Clock size={14} /><span><small>Recorded</small><time>{new Date(expense.recorded_at || expense.expense_date).toLocaleString()}</time></span></span>
            {expense.status === "cleared" && expense.cleared_at && <span className="expense-time-line cleared-time"><CheckCircle2 size={14} /><span><small>Cleared</small><time>{new Date(expense.cleared_at).toLocaleString()}</time><em>by {clearedBy(expense)}</em></span></span>}
          </span>
          <b>{expense.currency} {Number(expense.amount).toLocaleString()}</b>
          <span><span className={`status ${expense.status}`}>{expense.status}</span>{expense.status !== "cleared" && <><button className="row-action" onClick={() => edit(expense)}><Pencil size={13} /></button><button className="row-action" onClick={() => remove(expense)}><Trash2 size={13} /></button></>}</span>
        </div>)}
      </div>

      <ExpenseCalendar expenses={expenses} />
    </AppPage>
  );
}
