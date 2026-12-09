"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { TONE_STYLES } from "@/config/theme.config";
import { getAssigneeTone, getInitials } from "@/lib/initials";
import type {
  BoardDensity,
  KanbanCard as KanbanCardType,
  KanbanColumn,
} from "@/types/kanban";

interface KanbanCardProps {
  card: KanbanCardType;
  columnId: string;
  columns: KanbanColumn[];
  density?: BoardDensity;
  spotlightState?: "active" | "dimmed" | "none";
  disableDrag?: boolean;
  onEdit: (card: KanbanCardType, columnId: string) => void;
  onDelete: (cardId: string) => void;
  onMoveToColumn: (cardId: string, targetColumnId: string) => void;
  isOverlay?: boolean;
}

const ICON_BUTTON =
  "inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors pointer-coarse:h-10 pointer-coarse:w-10";

export function KanbanCard({
  card,
  columnId,
  columns,
  density = "comfortable",
  spotlightState = "none",
  disableDrag = false,
  onEdit,
  onDelete,
  onMoveToColumn,
  isOverlay = false,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", cardId: card.id, columnId },
    disabled: isOverlay || disableDrag,
  });

  const stageTone = columns.find((col) => col.id === columnId)?.tone ?? "blue";
  const avatarStyle = TONE_STYLES[getAssigneeTone(card.assignee)].avatarClass;
  const isCompact = density === "compact";
  const gripId = `grip-${card.id}`;

  function handleArticlePointerDown(event: React.PointerEvent<HTMLElement>) {
    if (disableDrag) return;
    const target = event.target as HTMLElement;
    if (target.closest("button, select, input, textarea, a")) return;
    listeners?.onPointerDown?.(event as unknown as PointerEvent);
  }

  /** Shortcuts while the card's handle has focus: E edit, Delete remove, 1-5 move. */
  function handleHandleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    listeners?.onKeyDown?.(event);
    if (
      isDragging ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "e") {
      event.preventDefault();
      onEdit(card, columnId);
    } else if (key === "delete" || key === "backspace") {
      event.preventDefault();
      onDelete(card.id);
    } else if (/^[1-9]$/.test(key)) {
      const target = columns[Number(key) - 1];
      if (!target || target.id === columnId) return;
      event.preventDefault();
      onMoveToColumn(card.id, target.id);
      requestAnimationFrame(() => document.getElementById(gripId)?.focus());
    }
  }

  let stateClasses = "";
  if (isOverlay) {
    stateClasses =
      "rotate-[1deg] motion-reduce:rotate-0 cursor-grabbing ring-2 ring-[var(--accent)] shadow-[0_18px_40px_var(--shadow-drag-ink)]";
  } else if (isDragging) {
    stateClasses =
      "border-dashed border-[var(--accent)]! bg-[var(--accent-soft)]! shadow-none! [&>*]:opacity-0";
  } else if (spotlightState === "active") {
    stateClasses = "ring-2 ring-[var(--accent)]";
  } else if (spotlightState === "dimmed") {
    stateClasses = "grayscale border-dashed bg-[var(--bg-column)]! shadow-none!";
  }

  return (
    <article
      ref={isOverlay || disableDrag ? undefined : setNodeRef}
      style={
        isOverlay
          ? undefined
          : { transform: CSS.Transform.toString(transform), transition }
      }
      onPointerDown={isOverlay ? undefined : handleArticlePointerDown}
      aria-label={card.title}
      data-testid={`card-${card.id}`}
      data-density={density}
      data-spotlight={spotlightState}
      className={`kanban-surface group relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] select-none hover:bg-[var(--bg-card-hover)] ${
        isCompact ? "p-2.5 pl-3.5" : "p-4 pl-5"
      } ${disableDrag && !isOverlay ? "cursor-default" : "cursor-grab"} ${stateClasses}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 ${TONE_STYLES[stageTone].accentBarClass}`}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-1.5">
          {!disableDrag && (
            <button
              type="button"
              id={isOverlay ? undefined : gripId}
              aria-label={`Drag ${card.title}. Shortcuts: E edit, Delete remove, 1 to ${columns.length} move to column`}
              {...(isOverlay ? {} : attributes)}
              {...(isOverlay ? {} : listeners)}
              onKeyDown={isOverlay ? undefined : handleHandleKeyDown}
              data-testid={isOverlay ? undefined : `grip-${card.id}`}
              className="mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-grab items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)] active:cursor-grabbing pointer-coarse:h-10 pointer-coarse:w-10"
            >
              <GripVertical className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <h3
            className={`font-semibold leading-snug text-[var(--text-primary)] break-words ${
              isCompact ? "text-xs" : "text-sm"
            }`}
          >
            {card.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onEdit(card, columnId)}
            aria-label={`Edit card ${card.title}`}
            data-testid={`edit-card-${card.id}`}
            className={`${ICON_BUTTON} hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(card.id)}
            aria-label={`Delete card ${card.title}`}
            data-testid={`delete-card-${card.id}`}
            className={`${ICON_BUTTON} hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {card.details && (
        <p
          className={`text-xs leading-relaxed text-[var(--text-secondary)] break-words ${
            disableDrag ? "" : "pl-7"
          } ${isCompact ? "mt-1 line-clamp-1" : "mt-2"}`}
        >
          {card.details}
        </p>
      )}

      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] ${
          disableDrag ? "" : "pl-7"
        } ${isCompact ? "mt-2 pt-2" : "mt-3.5 pt-3"}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight ${avatarStyle} ${
              isCompact ? "h-5 w-5 text-[10px]" : "h-6 w-6 text-[11px]"
            }`}
          >
            {getInitials(card.assignee)}
          </span>
          <span className="truncate text-xs font-medium text-[var(--text-primary)]">
            {card.assignee}
          </span>
        </div>

        <select
          aria-label={`Move ${card.title} to column`}
          value={columnId}
          onChange={(e) => onMoveToColumn(card.id, e.target.value)}
          className="min-h-[28px] max-w-[116px] truncate rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] pointer-coarse:min-h-10"
        >
          {columns.map((col) => (
            <option key={col.id} value={col.id}>
              {col.title}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
