"use client";

import { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import { KanbanCard } from "@/components/KanbanCard";
import { TONE_STYLES } from "@/config/theme.config";
import type { KanbanCard as KanbanCardType, KanbanColumn as KanbanColumnType } from "@/types/kanban";

interface KanbanColumnProps {
  column: KanbanColumnType;
  cards: KanbanCardType[];
  totalColumnCount: number;
  isFiltered: boolean;
  allColumns: KanbanColumnType[];
  onRenameColumn: (columnId: string, title: string) => void;
  onOpenAddCard: (column: KanbanColumnType) => void;
  onOpenEditCard: (card: KanbanCardType, columnId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onMoveCardToColumn: (cardId: string, targetColumnId: string) => void;
}

export function KanbanColumn({
  column,
  cards,
  totalColumnCount,
  isFiltered,
  allColumns,
  onRenameColumn,
  onOpenAddCard,
  onOpenEditCard,
  onDeleteCard,
  onMoveCardToColumn,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      columnId: column.id,
    },
  });

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing() {
    setDraftTitle(column.title);
    setIsEditing(true);
  }

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.keyCode === 229) {
        return;
      }
      commitRename();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setDraftTitle(column.title);
      setIsEditing(false);
    }
  }

  const toneStyle = TONE_STYLES[column.tone];

  return (
    <div
      data-testid={`column-${column.id}`}
      className="kanban-surface flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-column)]"
    >
      <div className={`h-1.5 w-full ${toneStyle.accentBarClass}`} aria-hidden="true" />

      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            aria-label={`Column name for ${column.title}`}
            data-testid={`rename-input-${column.id}`}
            maxLength={40}
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitRename}
            onKeyDown={handleKeyDown}
            className="min-h-[34px] w-full rounded-lg border border-[var(--tone-cobalt)] bg-[var(--bg-input)] px-2.5 py-1 text-sm font-bold text-[var(--text-primary)]"
          />
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <h2 className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)]">
              {column.title}
            </h2>
            <button
              type="button"
              onClick={startEditing}
              aria-label={`Rename column ${column.title}`}
              data-testid={`rename-btn-${column.id}`}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <span
          data-testid={`count-${column.id}`}
          className={`inline-flex h-6 min-w-[24px] shrink-0 items-center justify-center rounded-full px-2 font-mono text-xs font-bold tabular-nums ${toneStyle.badgeClass}`}
        >
          {isFiltered ? `${cards.length}/${totalColumnCount}` : cards.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        data-testid={`dropzone-${column.id}`}
        className={`flex-1 px-3 py-2 transition-colors ${
          isOver ? "bg-[var(--tone-cobalt-soft)]/50" : ""
        }`}
      >
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {cards.map((card) => (
                <li key={card.id}>
                  <KanbanCard
                    card={card}
                    columnId={column.id}
                    columns={allColumns}
                    onEdit={onOpenEditCard}
                    onDelete={onDeleteCard}
                    onMoveToColumn={onMoveCardToColumn}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-[112px] items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)]/50 px-4 py-6 text-center text-xs font-medium text-[var(--text-muted)]">
              {isFiltered ? "No matching cards" : "Drop a card here"}
            </div>
          )}
        </SortableContext>
      </div>

      <div className="p-3 pt-1.5">
        <button
          type="button"
          onClick={() => onOpenAddCard(column)}
          data-testid={`add-card-${column.id}`}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-[var(--bg-card)]/75 px-3 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-card)]"
        >
          <Plus className="h-4 w-4 text-[var(--tone-cobalt)]" aria-hidden="true" />
          <span>Add card</span>
        </button>
      </div>
    </div>
  );
}
