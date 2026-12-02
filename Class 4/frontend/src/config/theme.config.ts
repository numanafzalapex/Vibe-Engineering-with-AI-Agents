import type { ColumnTone, ThemeMode } from "@/types/kanban";

/**
 * Configuration-driven Material-inspired color scheme metadata.
 * Contrast pairs are implemented via CSS design tokens in globals.css.
 */
export const THEME_CONFIG: {
  defaultSchemeMeta: string;
  labels: Record<ThemeMode, string>;
} = {
  defaultSchemeMeta: "light dark",
  labels: {
    light: "Day mode",
    dark: "Night mode",
  },
};

export const TONE_STYLES: Record<
  ColumnTone,
  {
    accentBarClass: string;
    badgeClass: string;
    avatarClass: string;
  }
> = {
  cobalt: {
    accentBarClass: "bg-[var(--tone-cobalt)]",
    badgeClass: "bg-[var(--tone-cobalt-soft)] text-[var(--tone-cobalt-ink)]",
    avatarClass: "bg-[var(--tone-cobalt)] text-[var(--on-accent)]",
  },
  teal: {
    accentBarClass: "bg-[var(--tone-teal)]",
    badgeClass: "bg-[var(--tone-teal-soft)] text-[var(--tone-teal-ink)]",
    avatarClass: "bg-[var(--tone-teal)] text-[var(--on-accent)]",
  },
  coral: {
    accentBarClass: "bg-[var(--tone-coral)]",
    badgeClass: "bg-[var(--tone-coral-soft)] text-[var(--tone-coral-ink)]",
    avatarClass: "bg-[var(--tone-coral)] text-[var(--on-accent)]",
  },
};
