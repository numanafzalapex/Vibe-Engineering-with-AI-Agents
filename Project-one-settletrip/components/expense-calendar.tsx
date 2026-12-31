"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatReportDateTime, timestamp } from "@/lib/date-format";

type CalendarExpense = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  expense_date: string;
  status: string;
  category?: string;
  expense_at?: string;
  recorded_at?: string;
  cleared_at?: string | null;
  cleared_by?: string | null;
};

export function ExpenseCalendar({ expenses, className = "" }: { expenses: CalendarExpense[]; className?: string }) {
  const [month, setMonth] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [selected, setSelected] = useState<CalendarExpense | null>(null);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, index) => {
    const day = index - first + 1;
    return day > 0 && day <= days ? day : null;
  });
  const byDay = useMemo(() => {
    const map = new Map<number, CalendarExpense[]>();
    [...expenses].sort((a, b) => timestamp(b.expense_at || b.recorded_at || b.expense_date) - timestamp(a.expense_at || a.recorded_at || a.expense_date)).forEach((expense) => {
      const date = expense.expense_at ? new Date(expense.expense_at) : new Date(`${expense.expense_date}T00:00:00`);
      if (date.getFullYear() === year && date.getMonth() === monthIndex) {
        map.set(date.getDate(), [...(map.get(date.getDate()) || []), expense]);
      }
    });
    return map;
  }, [expenses, year, monthIndex]);

  return (
    <section className={`calendar-card ${className}`}>
      <div className="calendar-head">
        <div><h2>Expense calendar</h2><p>Tap an expense to view details</p></div>
        <div className="calendar-controls">
          <button onClick={() => setMonth(new Date(year, monthIndex - 1, 1))} aria-label="Previous month"><ChevronLeft size={16} /></button>
          <strong>{month.toLocaleString("en-US", { month: "short", year: "numeric" })}</strong>
          <button onClick={() => setMonth(new Date(year, monthIndex + 1, 1))} aria-label="Next month"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="calendar-weekdays">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">
        {cells.map((day, index) => {
          const dayExpenses = day ? byDay.get(day) || [] : [];
          return <div className={`calendar-day ${dayExpenses.length ? "has-expenses" : ""}`} key={`${year}-${monthIndex}-${index}`}>
            {day && <><b>{day}</b>{dayExpenses.length > 0 && <span className="calendar-expense-count">{dayExpenses.length}</span>}{dayExpenses.map((expense) => <button className={`calendar-expense ${expense.status}`} key={expense.id} onClick={() => setSelected(expense)}>{expense.title}</button>)}</>}
          </div>;
        })}
      </div>
      {selected && <div className="expense-dialog-backdrop" role="presentation" onClick={() => setSelected(null)}>
        <div className="expense-dialog" role="dialog" aria-modal="true" aria-labelledby="expense-detail-title" onClick={(event) => event.stopPropagation()}>
          <button className="dialog-close" onClick={() => setSelected(null)} aria-label="Close expense details"><X size={18} /></button>
          <span className={`status ${selected.status}`}>{selected.status}</span>
          <h3 id="expense-detail-title">{selected.title}</h3>
          <strong className="dialog-amount">{selected.currency} {Number(selected.amount).toLocaleString()}</strong>
          <dl>
            <div><dt>Category</dt><dd>{selected.category || "General"}</dd></div>
            <div><dt>Expense date &amp; time</dt><dd>{formatReportDateTime(selected.expense_at || selected.expense_date)}</dd></div>
            <div><dt>Recorded date &amp; time</dt><dd>{formatReportDateTime(selected.recorded_at || selected.expense_date)}</dd></div>
            {selected.status === "cleared" && <>
              <div><dt>Cleared date &amp; time</dt><dd>{formatReportDateTime(selected.cleared_at)}</dd></div>
              <div><dt>Cleared by</dt><dd>{selected.cleared_by || "You"}</dd></div>
            </>}
          </dl>
        </div>
      </div>}
      <div className="calendar-legend"><span><i className="pending-dot" /> Pending</span><span><i className="cleared-dot" /> Cleared</span></div>
    </section>
  );
}
