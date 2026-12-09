/**
 * Due date helpers. Dates are plain YYYY-MM-DD strings compared as UTC midnights,
 * so results are identical on the server and in the browser.
 */

export type DueStatus = "overdue" | "today" | "soon" | "later" | "done";

export interface DueInfo {
  status: DueStatus;
  /** Whole days from today to the due date; negative when overdue. */
  days: number;
  label: string;
  /** Full date for tooltips and screen readers, e.g. "Wednesday, December 9, 2026". */
  fullDate: string;
}

/** Days ahead (after today) that count as "due soon". */
export const DUE_SOON_DAYS = 3;

const DAY_MS = 86_400_000;

function toUtc(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

/** Local calendar date of a Date as YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const date = toUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((toUtc(toIso).getTime() - toUtc(fromIso).getTime()) / DAY_MS);
}

export function formatShortDate(iso: string, today: string): string {
  const sameYear = iso.slice(0, 4) === today.slice(0, 4);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  }).format(toUtc(iso));
}

function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(toUtc(iso));
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** Describe a card's due date relative to today; null when it has none. */
export function getDueInfo(
  dueDate: string,
  today: string,
  isDone: boolean
): DueInfo | null {
  if (!dueDate) return null;
  const days = daysBetween(today, dueDate);
  const fullDate = formatFullDate(dueDate);
  const shortDate = formatShortDate(dueDate, today);

  if (isDone) return { status: "done", days, label: shortDate, fullDate };
  if (days < 0) {
    return { status: "overdue", days, label: `${plural(-days, "day")} overdue`, fullDate };
  }
  if (days === 0) return { status: "today", days, label: "Due today", fullDate };
  if (days === 1) return { status: "soon", days, label: "Due tomorrow", fullDate };
  if (days <= DUE_SOON_DAYS) {
    return { status: "soon", days, label: `Due in ${days} days`, fullDate };
  }
  return { status: "later", days, label: `Due ${shortDate}`, fullDate };
}
