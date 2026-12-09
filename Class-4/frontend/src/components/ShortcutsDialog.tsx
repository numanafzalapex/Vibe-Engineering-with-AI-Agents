"use client";

import { useEffect, useId, useRef } from "react";
import { Keyboard, X } from "lucide-react";
import { useModalDialog } from "@/lib/useModalDialog";

interface ShortcutsDialogProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: "/", description: "Focus the task search bar on the Board" },
  { keys: "?", description: "Open or close this keyboard shortcut guide" },
  { keys: "Ctrl + Z", description: "Undo the last change, including moves and resets" },
  { keys: "Space + Arrows", description: "Pick up and move a card from its drag handle" },
  { keys: "E", description: "Edit the card whose drag handle is focused" },
  { keys: "Delete", description: "Delete the card whose drag handle is focused" },
  { keys: "1 - 5", description: "Move the focused card to that column" },
  { keys: "Arrow Left / Right", description: "Switch between Board and Dashboard when a tab is focused" },
  { keys: "Enter / Esc", description: "Save or cancel while renaming a column" },
  { keys: "Esc", description: "Dismiss any open modal dialog" },
] as const;

export function ShortcutsDialog({ open, onClose }: ShortcutsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  useModalDialog(dialogRef, open, onClose);

  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: "any" } as Record<string, string>)}
      data-testid="shortcuts-dialog"
      className="kanban-surface w-[min(92vw,30rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-dialog)] p-0 text-[var(--text-primary)] shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]"
          >
            <Keyboard className="h-4 w-4" />
          </span>
          <h1 id={headingId} className="text-base font-bold text-[var(--text-primary)]">
            Keyboard shortcuts and tips
          </h1>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close shortcuts guide"
          data-testid="close-shortcuts-btn"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-6 py-5">
        <dl className="divide-y divide-[var(--border-subtle)]">
          {SHORTCUTS.map((item) => (
            <div
              key={item.keys}
              className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
            >
              <dt className="text-sm text-[var(--text-secondary)]">
                {item.description}
              </dt>
              <dd className="shrink-0">
                <kbd className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {item.keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
