"use client";

import { TONE_ICONS, TONE_STYLES } from "@/config/theme.config";
import type { KanbanColumn } from "@/types/kanban";

interface StageStripProps {
  columns: KanbanColumn[];
  totalCards: number;
}

/** Proportional stage overview; each segment jumps to its column. */
export function StageStrip({ columns, totalCards }: StageStripProps) {
  function jumpToColumn(columnId: string) {
    const section = document.getElementById(`stage-${columnId}`);
    if (!section) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "start",
    });
    section.focus({ preventScroll: true });
  }

  return (
    <nav
      aria-label="Stage overview"
      data-testid="stage-strip"
      className="kanban-surface mb-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-header)] p-2"
    >
      <ol className="flex gap-1.5">
        {columns.map((column) => {
          const count = column.cardIds.length;
          const share = totalCards ? Math.round((count / totalCards) * 100) : 0;
          const tone = TONE_STYLES[column.tone];
          const Icon = TONE_ICONS[column.tone];
          return (
            <li
              key={column.id}
              className="min-w-0"
              style={{ flexGrow: Math.max(count, 1), flexBasis: 0 }}
            >
              <button
                type="button"
                onClick={() => jumpToColumn(column.id)}
                aria-label={`${column.title}: ${count} ${count === 1 ? "task" : "tasks"}, ${share}%. Jump to column`}
                data-testid={`stage-segment-${column.id}`}
                className="group flex w-full flex-col gap-1.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-pill)]"
              >
                <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${tone.textClass}`} aria-hidden="true" />
                  <span className="hidden truncate sm:inline">{column.title}</span>
                  <span className="ml-auto font-mono tabular-nums text-[var(--text-primary)]">
                    {count}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-full rounded-full ${tone.barClass} ${count ? "" : "opacity-25"}`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
