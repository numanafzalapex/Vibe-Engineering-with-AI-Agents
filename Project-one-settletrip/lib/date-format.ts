const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** Formats report timestamps in the application's local timezone. */
export function formatReportDateTime(value?: string | null) {
  if (!value) return "Not available";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return "Not available";

  const hour = date.getHours();
  const hour12 = hour % 12 || 12;
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${pad(date.getDate())}-${MONTHS[date.getMonth()]}-${date.getFullYear()} ${pad(hour12)}:${pad(date.getMinutes())}:${pad(date.getSeconds())} ${hour >= 12 ? "PM" : "AM"}`;
}

export function timestamp(value?: string | null) {
  if (!value) return 0;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}
