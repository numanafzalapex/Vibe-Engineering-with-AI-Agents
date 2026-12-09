import type { ColumnTone } from "@/types/kanban";

const TONES: ColumnTone[] = ["blue", "sky", "navy", "ink", "slate"];

/** Compute up to two uppercase initials from a person's full name. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Map a person's name deterministically to one of the five palette tones. */
export function getAssigneeTone(name: string): ColumnTone {
  const normalized = name.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length];
}
