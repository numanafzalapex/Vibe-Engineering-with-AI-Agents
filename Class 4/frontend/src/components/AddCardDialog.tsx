"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import type { KanbanColumn } from "@/types/kanban";

interface AddCardDialogProps {
  targetColumn: KanbanColumn | null;
  onClose: () => void;
  onAddCard: (input: {
    columnId: string;
    title: string;
    details: string;
    assignee: string;
  }) => void;
}

export function AddCardDialog({
  targetColumn,
  onClose,
  onAddCard,
}: AddCardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const assigneeInputRef = useRef<HTMLInputElement>(null);

  const headingId = useId();
  const titleId = useId();
  const titleErrorId = useId();
  const detailsId = useId();
  const assigneeId = useId();
  const assigneeErrorId = useId();
  const assigneesListId = useId();

  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");
  const [touched, setTouched] = useState<{ title: boolean; assignee: boolean }>({
    title: false,
    assignee: false,
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (targetColumn) {
      if (!dialog.open) {
        dialog.showModal();
      }
      titleInputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [targetColumn]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setTitle("");
      setDetails("");
      setAssignee("");
      setTouched({ title: false, assignee: false });
      setSubmitted(false);
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    // Fallback light dismiss when closedby="any" is unsupported
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      return () => {
        dialog.removeEventListener("close", handleClose);
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [onClose]);

  const titleInvalid = (touched.title || submitted) && title.trim().length === 0;
  const assigneeInvalid =
    (touched.assignee || submitted) && assignee.trim().length === 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!targetColumn) return;

    if (!title.trim()) {
      titleInputRef.current?.focus();
      return;
    }

    if (!assignee.trim()) {
      assigneeInputRef.current?.focus();
      return;
    }

    onAddCard({
      columnId: targetColumn.id,
      title,
      details,
      assignee,
    });
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="kanban-surface w-[min(92vw,30rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0 text-[var(--text-primary)] shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-4">
        <div>
          <h1 id={headingId} className="text-lg font-bold text-[var(--text-primary)]">
            Add task card
          </h1>
          {targetColumn && (
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              Adding to <span className="font-semibold text-[var(--tone-cobalt)]">{targetColumn.title}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 px-6 py-5">
        <div>
          <label
            htmlFor={titleId}
            className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
          >
            Title <span className="text-[var(--danger)]" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id={titleId}
            name="title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
            aria-invalid={titleInvalid}
            aria-describedby={titleInvalid ? titleErrorId : undefined}
            placeholder="e.g. Finalize release notes"
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          {titleInvalid && (
            <p id={titleErrorId} className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              Please enter a card title.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={detailsId}
            className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
          >
            Details
          </label>
          <textarea
            id={detailsId}
            name="details"
            rows={3}
            maxLength={400}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Summarize the task scope or expected outcome"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div>
          <label
            htmlFor={assigneeId}
            className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
          >
            Responsible person <span className="text-[var(--danger)]" aria-hidden="true">*</span>
          </label>
          <input
            ref={assigneeInputRef}
            id={assigneeId}
            name="assignee"
            type="text"
            list={assigneesListId}
            required
            maxLength={80}
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, assignee: true }))}
            aria-invalid={assigneeInvalid}
            aria-describedby={assigneeInvalid ? assigneeErrorId : undefined}
            placeholder="Select or enter a name"
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <datalist id={assigneesListId}>
            {BOARD_CONFIG.suggestedAssignees.map((person) => (
              <option key={person} value={person} />
            ))}
          </datalist>
          {assigneeInvalid && (
            <p id={assigneeErrorId} className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              Please assign a responsible person.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="min-h-[42px] rounded-full border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] rounded-full bg-[var(--tone-cobalt)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] shadow-sm transition-opacity hover:opacity-90"
          >
            Add card
          </button>
        </div>
      </form>
    </dialog>
  );
}
