import {
  Calendar,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  CircleCheckBig,
  CircleDot,
  Eye,
  Inbox,
  LoaderCircle,
  SignalHigh,
  SignalLow,
  SignalMedium,
  type LucideIcon,
} from "lucide-react";
import type { DueStatus } from "@/lib/dates";
import type { ColumnTone, Priority, ThemePreference } from "@/types/kanban";

export const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  label: string;
}> = [
  { value: "light", label: "Day mode" },
  { value: "dark", label: "Night mode" },
  { value: "system", label: "Match system" },
];

export interface ToneStyle {
  cssVar: string;
  barClass: string;
  softClass: string;
  textClass: string;
  avatarClass: string;
}

/** Standard status colors for stages, badges, and the dashboard. */
export const TONE_STYLES: Record<ColumnTone, ToneStyle> = {
  slate: {
    cssVar: "var(--slate)",
    barClass: "bg-[var(--slate)]",
    softClass: "bg-[var(--slate-soft)] text-[var(--slate-ink)]",
    textClass: "text-[var(--slate-ink)]",
    avatarClass: "bg-[var(--slate)] text-[var(--on-accent)]",
  },
  blue: {
    cssVar: "var(--blue)",
    barClass: "bg-[var(--blue)]",
    softClass: "bg-[var(--blue-soft)] text-[var(--blue-ink)]",
    textClass: "text-[var(--blue-ink)]",
    avatarClass: "bg-[var(--blue)] text-[var(--on-accent)]",
  },
  amber: {
    cssVar: "var(--amber)",
    barClass: "bg-[var(--amber)]",
    softClass: "bg-[var(--amber-soft)] text-[var(--amber-ink)]",
    textClass: "text-[var(--amber-ink)]",
    avatarClass: "bg-[var(--amber)] text-[var(--on-accent)]",
  },
  violet: {
    cssVar: "var(--violet)",
    barClass: "bg-[var(--violet)]",
    softClass: "bg-[var(--violet-soft)] text-[var(--violet-ink)]",
    textClass: "text-[var(--violet-ink)]",
    avatarClass: "bg-[var(--violet)] text-[var(--on-accent)]",
  },
  green: {
    cssVar: "var(--green)",
    barClass: "bg-[var(--green)]",
    softClass: "bg-[var(--green-soft)] text-[var(--green-ink)]",
    textClass: "text-[var(--green-ink)]",
    avatarClass: "bg-[var(--green)] text-[var(--on-accent)]",
  },
};

/** One icon per stage so stages never rely on color alone. */
export const TONE_ICONS: Record<ColumnTone, LucideIcon> = {
  slate: Inbox,
  blue: CircleDot,
  amber: LoaderCircle,
  violet: Eye,
  green: CircleCheckBig,
};

/** Avatar style for a person shown outside any stage (theme blue). */
export const PERSON_AVATAR_CLASS = "bg-[var(--accent)] text-[var(--on-accent)]";

const DANGER_SOFT = "bg-[var(--danger-soft)] text-[var(--danger)]";

/** Priority levels, highest first, each with a label, signal icon, and status color. */
export const PRIORITY_STYLES: Record<
  Priority,
  { label: string; icon: LucideIcon; className: string }
> = {
  high: { label: "High", icon: SignalHigh, className: DANGER_SOFT },
  medium: { label: "Medium", icon: SignalMedium, className: TONE_STYLES.amber.softClass },
  low: { label: "Low", icon: SignalLow, className: TONE_STYLES.slate.softClass },
};

export const PRIORITY_ORDER: Priority[] = ["high", "medium", "low"];

/** Due status colors and icons: red overdue, amber today, blue soon, neutral later, green done. */
export const DUE_STYLES: Record<DueStatus, { icon: LucideIcon; className: string }> = {
  overdue: { icon: CalendarX2, className: DANGER_SOFT },
  today: { icon: CalendarClock, className: TONE_STYLES.amber.softClass },
  soon: { icon: CalendarDays, className: TONE_STYLES.blue.softClass },
  later: { icon: Calendar, className: "bg-[var(--bg-pill)] text-[var(--text-secondary)]" },
  done: { icon: CalendarCheck, className: TONE_STYLES.green.softClass },
};
