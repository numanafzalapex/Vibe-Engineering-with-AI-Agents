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
    data: {
      type: "card",
      cardId: card.id,
      columnId,
    },
    disabled: isOverlay || disableDrag,
  });

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const assigneeTone = getAssigneeTone(card.assignee);
  const avatarStyle = TONE_STYLES[assigneeTone].avatarClass;
  const isCompact = density === "compact";

  function handleArticlePointerDown(event: React.PointerEvent<HTMLElement>) {
    if (disableDrag) return;
    const target = event.target as HTMLElement;
    if (target.closest("button, select, input, textarea, a")) {
      return;
    }
    listeners?.onPointerDown?.(event as unknown as PointerEvent);
  }

  let spotlightClasses = "";
  if (spotlightState === "active") {
    spotlightClasses = "ring-2 ring-[var(--tone-cobalt)]";
  } else if (spotlightState === "dimmed") {
    spotlightClasses = "grayscale border-dashed bg-[var(--bg-column)]! shadow-none!";
  }

  return (
    <article
      ref={isOverlay || disableDrag ? undefined : setNodeRef}
      style={{
        ...style,
        boxShadow: isOverlay
          ? "0 16px 32px var(--shadow-drag-ink)"
          : "0 1px 3px var(--shadow-ink)",
      }}
      onPointerDown={isOverlay ? undefined : handleArticlePointerDown}
      data-testid={`card-${card.id}`}
      data-density={density}
      data-spotlight={spotlightState}
      className={`kanban-surface group relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] transition-all select-none hover:bg-[var(--bg-card-hover)] ${
        isCompact ? "p-2.5" : "p-4"
      } ${isDragging ? "opacity-35" : ""} ${spotlightClasses} ${
        isOverlay
          ? "rotate-[1deg] cursor-grabbing ring-2 ring-[var(--tone-cobalt)]"
          : disableDrag
            ? "cursor-default"
            : "cursor-grab"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-1.5">
          {!disableDrag && (
            <button
              type="button"
              aria-label={`Reorder or drag ${card.title}`}
              {...(isOverlay ? {} : attributes)}
              {...(isOverlay ? {} : listeners)}
              className="mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-grab items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)] active:cursor-grabbing"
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
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--tone-cobalt-soft)] hover:text-[var(--tone-cobalt)]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(card.id)}
            aria-label={`Delete card ${card.title}`}
            data-testid={`delete-card-${card.id}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {card.details && (
        <p
          className={`text-xs leading-relaxed text-[var(--text-secondary)] break-words ${
            disableDrag ? "pl-0" : "pl-7"
          } ${isCompact ? "mt-1 line-clamp-1" : "mt-2"}`}
        >
          {card.details}
        </p>
      )}

      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] ${
          disableDrag ? "pl-0" : "pl-7"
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

        <label className="sr-only" htmlFor={`move-${card.id}`}>
          Move {card.title} to column
        </label>
        <select
          id={`move-${card.id}`}
          aria-label={`Move ${card.title} to column`}
          value={columnId}
          onChange={(e) => onMoveToColumn(card.id, e.target.value)}
          className="min-h-[28px] max-w-[116px] truncate rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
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
