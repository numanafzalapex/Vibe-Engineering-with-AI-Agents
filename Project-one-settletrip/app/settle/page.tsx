"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, CircleDollarSign, Search } from "lucide-react";
import { AppPage } from "@/components/app-page";
import { guestExpenses, guestPeople, guestSettlements } from "@/lib/guest-storage";
import { formatReportDateTime, timestamp } from "@/lib/date-format";

type Expense = { id: string; title: string; amount: number; currency: string; expense_date: string; expense_at?: string; trip_id: string };
type Participant = { id: string; full_name: string; kind: "contact" };
type SettlementRow = { id: string; expense_id: string; amount: number; currency: string; method: string; settled_at: string; transaction_id?: string; to_contact_id?: string; contact_recipient?: { full_name: string } | { full_name: string }[]; expenses?: { title: string } | { title: string }[] };
type SettlementGroup = { id: string; title: string; total: number; currency: string; rows: SettlementRow[] };
type TransactionGroup = { id: string; total: number; currency: string; method: string; date: string; settlements: SettlementGroup[] };

function roundMoney(value: number) { return Math.round(value * 100) / 100; }

export default function SettlePage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [history, setHistory] = useState<SettlementRow[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [people, setPeople] = useState<Participant[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [mode, setMode] = useState<"split" | "individual">("split");
  const [search, setSearch] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [expandedTx, setExpandedTx] = useState<string | null>(null);
  const [expandedSet, setExpandedSet] = useState<string | null>(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  async function load() {
    const response = await fetch("/api/settlements?history=true");
    const payload = await response.json().catch(() => ({}));
    if (response.ok) {
      setGuestMode(false);
      setExpenses(payload.data || []);
      setHistory(payload.history || []);
      return;
    }
    if (response.status === 401) {
      const selectedTrip = localStorage.getItem("settletrip-selected-trip") || "";
      const localExpenses = guestExpenses.all().filter((expense) => expense.status === "pending" && (!selectedTrip || expense.trip_id === selectedTrip)).sort((a, b) => timestamp(b.expense_at || b.recorded_at || b.expense_date) - timestamp(a.expense_at || a.recorded_at || a.expense_date));
      setGuestMode(true);
      setExpenses(localExpenses as Expense[]);
      setHistory(guestSettlements.all() as SettlementRow[]);
      return;
    }
    setExpenses([]);
    setHistory([]);
  }

  useEffect(() => { void load(); }, []);

  const picked = expenses.filter((expense) => selected.includes(expense.id));
  const total = picked.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const visiblePeople = people.filter((person) => person.full_name.toLowerCase().includes(search.toLowerCase()));
  const share = chosen.length ? roundMoney(total / chosen.length) : 0;

  async function loadPeople() {
    if (guestMode) {
      const localPeople = guestPeople.all().map((person) => ({ id: person.id, full_name: person.full_name, kind: "contact" as const }));
      const fallback = localPeople.length ? localPeople : [{ id: "guest-self", full_name: "You", kind: "contact" as const }];
      setPeople(fallback);
      setChosen(fallback.map((person) => person.id));
      setConfirming(false);
      return;
    }
    const all: Participant[] = [];
    for (const expense of picked) {
      const response = await fetch(`/api/trips/${expense.trip_id}/contacts`);
      const payload = await response.json().catch(() => ({}));
      (payload.data || []).forEach((person: { id: string; full_name: string }) => {
        if (!all.some((existing) => existing.id === person.id)) all.push({ ...person, kind: "contact" });
      });
    }
    setPeople(all);
    setChosen(all.map((person) => person.id));
    setConfirming(false);
  }

  useEffect(() => {
    if (!selected.length) {
      setPeople([]);
      setChosen([]);
      setConfirming(false);
      return;
    }
    void loadPeople();
    // Selected expense IDs intentionally trigger participant refreshes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected.join("|"), guestMode]);

  function toggleExpense(id: string) { setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); }
  function chooseSplit() { setMode("split"); setChosen(people.map((person) => person.id)); }
  function chooseIndividual() { setMode("individual"); setChosen((current) => current[0] ? [current[0]] : []); }
  function review() {
    if (!selected.length || !chosen.length) { setMessage({ type: "error", text: "Select expenses and at least one participant." }); return; }
    setConfirming(true);
  }

  async function confirm() {
    if (guestMode) {
      const transactionId = crypto.randomUUID();
      const paidAt = new Date().toISOString();
      picked.forEach((expense) => {
        const expenseAmount = Number(expense.amount);
        const baseShare = mode === "split" ? roundMoney(expenseAmount / chosen.length) : expenseAmount;
        let allocated = 0;
        chosen.forEach((personId, index) => {
          const person = people.find((item) => item.id === personId);
          const amount = mode === "split" && index === chosen.length - 1 ? roundMoney(expenseAmount - allocated) : baseShare;
          allocated = roundMoney(allocated + amount);
          guestSettlements.add({ expense_id: expense.id, transaction_id: transactionId, amount, currency: expense.currency, method: mode, settled_at: paidAt, to_contact_id: personId, contact_recipient: { full_name: person?.full_name || "Participant" }, expenses: { title: expense.title } });
        });
        guestExpenses.clear(expense.id);
      });
      setMessage({ type: "success", text: `${picked.length} expense${picked.length === 1 ? "" : "s"} cleared on this device.` });
      setSelected([]);
      setChosen([]);
      setConfirming(false);
      await load();
      return;
    }
    const participants = chosen.map((id) => ({ type: "contact", id }));
    const body = mode === "split" ? { expense_ids: selected, settlement_mode: "split", participants } : { expense_ids: selected, settlement_mode: "individual", payer: participants[0] };
    const response = await fetch("/api/settlements/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { setMessage({ type: "error", text: payload.error || "Bulk settlement could not be confirmed." }); return; }
    setMessage({ type: "success", text: payload.message || "Payment recorded." });
    setSelected([]);
    setChosen([]);
    setConfirming(false);
    await load();
  }

  const transactions = useMemo(() => {
    const grouped = new Map<string, TransactionGroup>();
    [...history].sort((a, b) => timestamp(b.settled_at) - timestamp(a.settled_at)).forEach((row) => {
      const transactionId = row.transaction_id || row.id;
      const title = Array.isArray(row.expenses) ? row.expenses[0]?.title : row.expenses?.title;
      let transaction = grouped.get(transactionId);
      if (!transaction) {
        transaction = { id: transactionId, total: 0, currency: row.currency, method: row.method, date: row.settled_at, settlements: [] };
        grouped.set(transactionId, transaction);
      }
      transaction.total += Number(row.amount);
      let settlement = transaction.settlements.find((item) => item.id === row.expense_id);
      if (!settlement) {
        settlement = { id: row.expense_id, title: title || "Settlement", total: 0, currency: row.currency, rows: [] };
        transaction.settlements.push(settlement);
      }
      settlement.total += Number(row.amount);
      settlement.rows.push(row);
    });
    return [...grouped.values()].sort((a, b) => timestamp(b.date) - timestamp(a.date));
  }, [history]);

  function participantName(row: SettlementRow) {
    const participant = Array.isArray(row.contact_recipient) ? row.contact_recipient[0] : row.contact_recipient;
    return participant?.full_name || "Participant";
  }

  return (
    <AppPage title="Settle up" description="Select pending expenses and clear them in one payment.">
      <div className="settle-layout">
        <section className="panel">
          <div className="panel-heading"><div><h2>Pending settlements</h2><p>Select multiple expenses for one payment</p></div></div>
          {message.text && <div className={`notice ${message.type}`}>{message.text}</div>}
          {expenses.length ? expenses.map((expense) => (
            <label className={`bulk-expense ${selected.includes(expense.id) ? "selected" : ""}`} key={expense.id}>
              <input type="checkbox" checked={selected.includes(expense.id)} onChange={() => toggleExpense(expense.id)} />
              <span><strong>{expense.title}</strong><small>{formatReportDateTime(expense.expense_at || expense.expense_date)}</small></span>
              <b>{expense.currency} {Number(expense.amount).toLocaleString()}</b><ArrowRight size={16} />
            </label>
          )) : <div className="empty-state compact"><Check size={27} /><h2>All clear for now</h2><p>No pending settlements.</p></div>}
          <div className="history-block">
            <h2>Settlement history</h2>
            {transactions.length ? transactions.map((transaction) => (
              <div className="transaction-group" key={transaction.id}>
                <button className="transaction-summary" onClick={() => setExpandedTx(expandedTx === transaction.id ? null : transaction.id)}>
                  <span><strong>Payment transaction</strong><small>{formatReportDateTime(transaction.date)} · {transaction.method} · {transaction.settlements.length} settlement{transaction.settlements.length === 1 ? "" : "s"}</small></span>
                  <b>{transaction.currency} {transaction.total.toLocaleString()}</b><ChevronDown size={15} />
                </button>
                {expandedTx === transaction.id && <div className="transaction-details">{transaction.settlements.map((settlement) => (
                  <div className="settlement-group" key={settlement.id}>
                    <button className="settlement-summary" onClick={() => { const key = `${transaction.id}-${settlement.id}`; setExpandedSet(expandedSet === key ? null : key); }}>
                      <span><strong>{settlement.title}</strong><small>Settlement total</small></span><b>{settlement.currency} {settlement.total.toLocaleString()}</b><ChevronDown size={14} />
                    </button>
                    {expandedSet === `${transaction.id}-${settlement.id}` && <div className="participant-details">{settlement.rows.map((row) => <div key={row.id}><span>{participantName(row)}</span><b>{row.currency} {Number(row.amount).toLocaleString()}</b></div>)}</div>}
                  </div>
                ))}</div>}
              </div>
            )) : <p>No settlements recorded yet.</p>}
          </div>
        </section>
        <section className="panel settlement-form-panel">
          <CircleDollarSign size={26} /><h2>{confirming ? "Confirm payment" : "Bulk payment"}</h2>
          {selected.length && !confirming ? <>
            <div className="bulk-total"><span>{selected.length} selected</span><strong>{picked[0]?.currency} {total.toLocaleString()}</strong></div>
            <div className="settlement-methods">
              <button className={mode === "split" ? "method selected" : "method"} onClick={chooseSplit}><strong>Split Among Participants</strong><small>All participants are selected by default.</small></button>
              <button className={mode === "individual" ? "method selected" : "method"} onClick={chooseIndividual}><strong>Paid by Individual</strong><small>Select one payer for the full total.</small></button>
            </div>
            {!people.length ? <button className="secondary-button" onClick={() => void loadPeople()}>Load participants</button> : <>
              <div className="participant-search"><Search size={15} /><input placeholder="Search participants" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
              <div className="participant-list">{visiblePeople.map((person) => <label key={person.id}><input type={mode === "individual" ? "radio" : "checkbox"} checked={chosen.includes(person.id)} onChange={() => mode === "individual" ? setChosen([person.id]) : setChosen((current) => current.includes(person.id) ? current.filter((id) => id !== person.id) : [...current, person.id])} />{person.full_name}</label>)}</div>
              {mode === "split" && chosen.length > 0 && <div className="share-preview">{chosen.map((id) => <small key={id}>{people.find((person) => person.id === id)?.full_name}<strong>{picked[0]?.currency} {share.toLocaleString()}</strong></small>)}</div>}
            </>}
            <button className="primary-button" onClick={review}>Review payment</button>
          </> : selected.length && confirming ? <>
            <div className="confirmation-summary"><strong>{mode === "split" ? "Split Among Participants" : "Paid by Individual"}</strong><p>{selected.length} expenses · {picked[0]?.currency} {total.toLocaleString()}</p>{chosen.map((id) => <span key={id}>{people.find((person) => person.id === id)?.full_name}<b>{picked[0]?.currency} {mode === "split" ? share.toLocaleString() : total.toLocaleString()}</b></span>)}</div>
            <button className="primary-button" onClick={() => void confirm()}>Confirm one payment and clear all</button><button className="secondary-button" onClick={() => setConfirming(false)}>Go back</button>
          </> : <p>Select one or more pending expenses to begin.</p>}
        </section>
      </div>
    </AppPage>
  );
}
