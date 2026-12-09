"use client";

import { useEffect, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import type { KanbanCard } from "@/types/kanban";

export interface DeletedCardSnapshot {
  card: KanbanCard;
  columnId: string;
  columnTitle: string;
  index: number;
}

interface UndoSnackbarProps {
  deletedInfo: DeletedCardSnapshot | null;
  suppressed: boolean;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoSnackbar({
  deletedInfo,
  suppressed,
  onUndo,
  onDismiss,
}: UndoSnackbarProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!deletedInfo || suppressed || paused) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [deletedInfo, suppressed, paused, onDismiss]);

  if (!deletedInfo || suppressed) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4"
    >
      <div
        role="status"
        data-testid="undo-snackbar"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setPaused(false);
          }
        }}
        className="kanban-surface pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-header)] px-4 py-3 text-sm text-[var(--text-primary)] shadow-xl"
      >
        <p className="min-w-0 flex-1 truncate">
          Deleted <span className="font-semibold">{deletedInfo.card.title}</span>
        </p>

        <button
          type="button"
          onClick={onUndo}
          data-testid="undo-delete-btn"
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--tone-cobalt)] px-3.5 py-1 text-xs font-semibold text-[var(--on-accent)] transition-opacity hover:opacity-90"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Undo</span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
