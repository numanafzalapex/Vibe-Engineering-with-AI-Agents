"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import { PRIORITY_ORDER, PRIORITY_STYLES } from "@/config/theme.config";
import { useModalDialog } from "@/lib/useModalDialog";
import type { KanbanCard, KanbanColumn, Priority } from "@/types/kanban";

export type CardFields = Omit<KanbanCard, "id">;

export type CardDialogState =
  | { mode: "create"; column: KanbanColumn; defaultAssignee?: string }
  | { mode: "edit"; card: KanbanCard; columnTitle: string };

interface CardDialogProps {
  dialogState: CardDialogState | null;
  onClose: () => void;
  onCreateCard: (input: CardFields & { columnId: string }) => void;
  onUpdateCard: (input: CardFields & { cardId: string }) => void;
}

interface CardDialogFormProps {
  dialogState: CardDialogState;
  headingId: string;
  onRequestClose: () => void;
  onCreateCard: CardDialogProps["onCreateCard"];
  onUpdateCard: CardDialogProps["onUpdateCard"];
}

function CardDialogForm({
  dialogState,
  headingId,
  onRequestClose,
  onCreateCard,
  onUpdateCard,
}: CardDialogFormProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const assigneeInputRef = useRef<HTMLInputElement>(null);

  const titleId = useId();
  const titleErrorId = useId();
  const detailsId = useId();
  const assigneeId = useId();
  const assigneeErrorId = useId();
  const assigneesListId = useId();
  const dueDateId = useId();

  const initialTitle = dialogState.mode === "edit" ? dialogState.card.title : "";
  const initialDetails =
    dialogState.mode === "edit" ? dialogState.card.details : "";
  const initialAssignee =
    dialogState.mode === "edit"
      ? dialogState.card.assignee
      : (dialogState.defaultAssignee ?? "");

  const [title, setTitle] = useState(initialTitle);
  const [details, setDetails] = useState(initialDetails);
  const [assignee, setAssignee] = useState(initialAssignee);
  const [priority, setPriority] = useState<Priority>(
    dialogState.mode === "edit" ? dialogState.card.priority : "medium"
  );
  const [dueDate, setDueDate] = useState(
    dialogState.mode === "edit" ? dialogState.card.dueDate : ""
  );
  const [touched, setTouched] = useState({ title: false, assignee: false });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  const titleInvalid = (touched.title || submitted) && title.trim().length === 0;
  const assigneeInvalid =
    (touched.assignee || submitted) && assignee.trim().length === 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!title.trim()) {
      titleInputRef.current?.focus();
      return;
    }

    if (!assignee.trim()) {
      assigneeInputRef.current?.focus();
      return;
    }

    if (dialogState.mode === "create") {
      onCreateCard({
        columnId: dialogState.column.id,
        title,
        details,
        assignee,
        priority,
        dueDate,
      });
    } else {
      onUpdateCard({
        cardId: dialogState.card.id,
        title,
        details,
        assignee,
        priority,
        dueDate,
      });
    }
    onRequestClose();
  }

  const isEdit = dialogState.mode === "edit";
  const subtitleColumn = isEdit
    ? dialogState.columnTitle
    : dialogState.column.title;

  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-4">
        <div>
          <h1 id={headingId} className="text-lg font-bold text-[var(--text-primary)]">
            {isEdit ? "Edit task card" : "Add task card"}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {isEdit ? "Editing in " : "Adding to "}
            <span className="font-semibold text-[var(--accent)]">
              {subtitleColumn}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestClose}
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

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
              Priority
            </legend>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] p-1">
              {PRIORITY_ORDER.map((level) => {
                const style = PRIORITY_STYLES[level];
                const Icon = style.icon;
                return (
                  <label
                    key={level}
                    className={`relative inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg px-1.5 text-xs font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)] ${
                      priority === level
                        ? style.className
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={level}
                      checked={priority === level}
                      onChange={() => setPriority(level)}
                      data-testid={`priority-${level}`}
                      className="sr-only"
                    />
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {style.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor={dueDateId}
              className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]"
            >
              Due date <span className="font-normal text-[var(--text-muted)]">(optional)</span>
            </label>
            <input
              id={dueDateId}
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              data-testid="due-date-input"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 py-2 text-base text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={onRequestClose}
            className="min-h-[42px] rounded-full border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] shadow-sm transition-opacity hover:opacity-90"
          >
            {isEdit ? "Save changes" : "Add card"}
          </button>
        </div>
      </form>
    </>
  );
}

export function CardDialog({
  dialogState,
  onClose,
  onCreateCard,
  onUpdateCard,
}: CardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useModalDialog(dialogRef, dialogState !== null, onClose);

  const formKey = dialogState
    ? dialogState.mode === "create"
      ? `create-${dialogState.column.id}-${dialogState.defaultAssignee ?? "any"}`
      : `edit-${dialogState.card.id}`
    : "idle";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="kanban-surface w-[min(92vw,30rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-dialog)] p-0 text-[var(--text-primary)] shadow-2xl"
    >
      {dialogState && (
        <CardDialogForm
          key={formKey}
          dialogState={dialogState}
          headingId={headingId}
          onRequestClose={() => dialogRef.current?.close()}
          onCreateCard={onCreateCard}
          onUpdateCard={onUpdateCard}
        />
      )}
    </dialog>
  );
}
