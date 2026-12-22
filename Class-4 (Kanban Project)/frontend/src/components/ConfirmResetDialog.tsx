"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useModalDialog } from "@/lib/useModalDialog";

interface ConfirmResetDialogProps {
  open: boolean;
  totalCards: number;
  onClose: () => void;
  onConfirmReset: () => void;
}

export function ConfirmResetDialog({
  open,
  totalCards,
  onClose,
  onConfirmReset,
}: ConfirmResetDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const descId = useId();

  useModalDialog(dialogRef, open, onClose);

  useEffect(() => {
    if (open) {
      cancelBtnRef.current?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      aria-describedby={descId}
      {...({ closedby: "any" } as Record<string, string>)}
      data-testid="confirm-reset-dialog"
      className="kanban-surface w-[min(92vw,26rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-dialog)] p-0 text-[var(--text-primary)] shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]"
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
          <h1 id={headingId} className="text-base font-bold text-[var(--text-primary)]">
            Reset board to sample data?
          </h1>
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close confirmation dialog"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 py-4">
        <p id={descId} className="text-sm leading-relaxed text-[var(--text-secondary)]">
          This will discard your in-session edits, custom column names, and current{" "}
          <span className="font-semibold text-[var(--text-primary)]">{totalCards}</span>{" "}
          {totalCards === 1 ? "task" : "tasks"}, restoring the initial five-column sample board.
          You can undo this with Ctrl+Z.
        </p>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={() => dialogRef.current?.close()}
            data-testid="cancel-reset-btn"
            className="min-h-[40px] rounded-full border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
          >
            Keep current board
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmReset();
              dialogRef.current?.close();
            }}
            data-testid="confirm-reset-btn"
            className="min-h-[40px] rounded-full bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)] shadow-sm transition-opacity hover:opacity-90"
          >
            Reset board
          </button>
        </div>
      </div>
    </dialog>
  );
}
