import {
  CircleCheckBig,
  CircleDot,
  Eye,
  Inbox,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";
import type { ColumnTone, ThemePreference } from "@/types/kanban";

export const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  label: string;
}> = [
  { value: "light", label: "Day mode" },
  { value: "dark", label: "Night mode" },
  { value: "system", label: "Match system" },
];

/** Per-stage shade and icon, so stages never rely on color alone. */
export const TONE_STYLES: Record<
  ColumnTone,
  {
    cssVar: string;
    accentBarClass: string;
    badgeClass: string;
    avatarClass: string;
    icon: LucideIcon;
  }
> = {
  slate: {
    cssVar: "var(--stage-slate)",
    accentBarClass: "bg-[var(--stage-slate)]",
    badgeClass: "bg-[var(--bg-pill)] text-[var(--text-primary)]",
    avatarClass: "bg-[var(--stage-slate)] text-[var(--on-accent)]",
    icon: Inbox,
  },
  sky: {
    cssVar: "var(--stage-sky)",
    accentBarClass: "bg-[var(--stage-sky)]",
    badgeClass: "bg-[var(--accent-soft)] text-[var(--text-primary)]",
    avatarClass: "bg-[var(--stage-sky)] text-[var(--on-accent)]",
    icon: CircleDot,
  },
  blue: {
    cssVar: "var(--stage-blue)",
    accentBarClass: "bg-[var(--stage-blue)]",
    badgeClass: "bg-[var(--accent)] text-[var(--on-accent)]",
    avatarClass: "bg-[var(--stage-blue)] text-[var(--on-accent)]",
    icon: LoaderCircle,
  },
  navy: {
    cssVar: "var(--stage-navy)",
    accentBarClass: "bg-[var(--stage-navy)]",
    badgeClass: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
    avatarClass: "bg-[var(--stage-navy)] text-[var(--on-accent)]",
    icon: Eye,
  },
  ink: {
    cssVar: "var(--stage-ink)",
    accentBarClass: "bg-[var(--stage-ink)]",
    badgeClass: "bg-[var(--ink)] text-[var(--on-ink)]",
    avatarClass: "bg-[var(--stage-ink)] text-[var(--on-ink)]",
    icon: CircleCheckBig,
  },
};
