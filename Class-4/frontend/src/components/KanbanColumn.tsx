"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import {
  CalendarX2,
  ChevronsLeftRight,
  ChevronsRightLeft,
  Pencil,
  Plus,
  Zap,
} from "lucide-react";
import { KanbanCard } from "@/components/KanbanCard";
import { BOARD_CONFIG } from "@/config/board.config";
import { TONE_ICONS, TONE_STYLES } from "@/config/theme.config";
import { getInitials } from "@/lib/initials";
import type {
  BoardDensity,
  KanbanCard as KanbanCardType,
  KanbanColumn as KanbanColumnType,
} from "@/types/kanban";

const MAX_AVATARS = 3;

interface KanbanColumnProps {
  column: KanbanColumnType;
  cards: KanbanCardType[];
  totalColumnCount: number;
  overdueCount: number;
  today: string;
  columnAssignees: string[];
  selectedAssignee: string;
  isFiltered: boolean;
  density: BoardDensity;
  spotlightAssignee: string | null;
  allColumns: KanbanColumnType[];
  onRenameColumn: (columnId: string, title: string) => void;
  onOpenAddCard: (column: KanbanColumnType) => void;
  onQuickAddCard: (columnId: string, title: string, assignee: string) => void;
  onSelectAssignee: (assignee: string) => void;
  onOpenEditCard: (card: KanbanCardType, columnId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onMoveCardToColumn: (cardId: string, targetColumnId: string) => void;
}

export function KanbanColumn({
  column,
  cards,
  totalColumnCount,
  overdueCount,
  today,
  columnAssignees,
  selectedAssignee,
  isFiltered,
  density,
  spotlightAssignee,
  allColumns,
  onRenameColumn,
  onOpenAddCard,
  onQuickAddCard,
  onSelectAssignee,
  onOpenEditCard,
  onDeleteCard,
  onMoveCardToColumn,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isQuickAdding, setIsQuickAdding] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickAssignee, setQuickAssignee] = useState<string>(
    BOARD_CONFIG.suggestedAssignees[0]
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const quickInputRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const bodyId = useId();
  const quickTitleId = useId();
  const quickAssigneeId = useId();

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", columnId: column.id },
  });

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (isQuickAdding) quickInputRef.current?.focus();
  }, [isQuickAdding]);

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  }

  function handleRenameKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      commitRename();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setDraftTitle(column.title);
      setIsEditing(false);
    }
  }

  function closeQuickAdd() {
    setQuickTitle("");
    setIsQuickAdding(false);
  }

  function handleQuickSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) {
      quickInputRef.current?.focus();
      return;
    }
    onQuickAddCard(column.id, trimmed, quickAssignee);
    closeQuickAdd();
  }

  function handleQuickKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeQuickAdd();
    } else if (
      event.key === "Enter" &&
      (event.nativeEvent.isComposing || event.keyCode === 229)
    ) {
      event.preventDefault();
    }
  }

  const toneStyle = TONE_STYLES[column.tone];
  const StageIcon = TONE_ICONS[column.tone];
  const countLabel = isFiltered ? `${cards.length}/${totalColumnCount}` : cards.length;
  const extraAssignees = columnAssignees.length - MAX_AVATARS;

  const collapseButton = (
    <button
      type="button"
      onClick={() => setIsCollapsed((prev) => !prev)}
      aria-expanded={!isCollapsed}
      aria-controls={bodyId}
      aria-label={`${isCollapsed ? "Expand" : "Collapse"} column ${column.title}`}
      data-testid={`collapse-btn-${column.id}`}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)] pointer-coarse:h-10 pointer-coarse:w-10"
    >
      {isCollapsed ? (
        <ChevronsLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <ChevronsRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <section
      ref={setNodeRef}
      id={`stage-${column.id}`}
      tabIndex={-1}
      aria-labelledby={headingId}
      data-testid={`column-${column.id}`}
      data-collapsed={isCollapsed}
      className={`kanban-surface flex shrink-0 snap-start scroll-ml-4 flex-col overflow-hidden rounded-2xl border bg-[var(--bg-column)] transition-colors ${
        isOver ? "border-[var(--accent)] ring-2 ring-[var(--accent)]" : "border-[var(--border-subtle)]"
      } ${
        isCollapsed
          ? "w-auto xl:w-16 xl:flex-none"
          : "w-[85%] sm:w-[60%] md:w-auto xl:min-w-0 xl:flex-1"
      }`}
    >
      <div className={`h-1.5 w-full ${toneStyle.barClass}`} aria-hidden="true" />

      <div
        className={`flex items-center gap-2 px-4 pt-3.5 pb-2.5 ${
          isCollapsed ? "justify-between xl:flex-col xl:px-2" : "justify-between"
        }`}
      >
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
            onKeyDown={handleRenameKeyDown}
            className="min-h-[34px] w-full rounded-lg border border-[var(--accent)] bg-[var(--bg-input)] px-2.5 py-1 text-sm font-bold text-[var(--text-primary)]"
          />
        ) : (
          <div
            className={`flex min-w-0 flex-1 items-center gap-1.5 ${
              isCollapsed ? "xl:flex-col" : ""
            }`}
          >
            <StageIcon
              className={`h-4 w-4 shrink-0 ${toneStyle.textClass}`}
              aria-hidden="true"
            />
            <h2
              id={headingId}
              className={`truncate text-sm font-bold tracking-tight text-[var(--text-primary)] ${
                isCollapsed ? "xl:[writing-mode:vertical-rl]" : ""
              }`}
            >
              {column.title}
            </h2>
            {!isCollapsed && (
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(column.title);
                  setIsEditing(true);
                }}
                aria-label={`Rename column ${column.title}`}
                data-testid={`rename-btn-${column.id}`}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)] pointer-coarse:h-10 pointer-coarse:w-10"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className={`flex shrink-0 items-center gap-1 ${isCollapsed ? "xl:flex-col" : ""}`}>
          <span
            data-testid={`count-${column.id}`}
            className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-2 font-mono text-xs font-bold tabular-nums ${toneStyle.softClass}`}
          >
            {countLabel}
          </span>
          {collapseButton}
        </div>
      </div>

      {!isCollapsed && (columnAssignees.length > 0 || overdueCount > 0) && (
        <div className="flex items-center justify-between gap-2 px-4 pb-2">
          <div
            role="group"
            aria-label={`People working in ${column.title}`}
            className="flex items-center"
          >
            {columnAssignees.slice(0, MAX_AVATARS).map((person) => {
              const active = selectedAssignee === person;
              return (
                <button
                  key={person}
                  type="button"
                  onClick={() => onSelectAssignee(active ? "" : person)}
                  aria-pressed={active}
                  aria-label={`Filter board to ${person}`}
                  title={person}
                  className={`-ml-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold first:ml-0 transition-transform hover:z-10 hover:-translate-y-0.5 ${
                    toneStyle.avatarClass
                  } ${active ? "border-[var(--accent)]" : "border-[var(--bg-canvas)]"}`}
                >
                  {getInitials(person)}
                </button>
              );
            })}
            {extraAssignees > 0 && (
              <span className="-ml-1.5 inline-flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-[var(--bg-canvas)] bg-[var(--bg-pill)] px-1 text-[10px] font-bold text-[var(--text-secondary)]">
                +{extraAssignees}
              </span>
            )}
          </div>
          {overdueCount > 0 && (
            <span
              data-testid={`overdue-count-${column.id}`}
              className="inline-flex h-6 items-center gap-1 rounded-full bg-[var(--danger-soft)] px-2 text-[11px] font-bold text-[var(--danger)] tabular-nums"
            >
              <CalendarX2 className="h-3.5 w-3.5" aria-hidden="true" />
              {overdueCount} overdue
            </span>
          )}
        </div>
      )}

      <div id={bodyId} hidden={isCollapsed} className="flex flex-1 flex-col">
        <div
          data-testid={`dropzone-${column.id}`}
          className={`mx-1.5 flex-1 rounded-xl px-1.5 py-2 transition-colors ${
            isOver ? "bg-[var(--accent-soft)]" : ""
          }`}
        >
          <SortableContext
            items={cards.map((card) => card.id)}
            strategy={verticalListSortingStrategy}
          >
            {cards.length > 0 ? (
              <ul
                aria-labelledby={headingId}
                className={`flex flex-col ${density === "compact" ? "gap-2" : "gap-3"}`}
              >
                {cards.map((card) => (
                  <li key={card.id}>
                    <KanbanCard
                      card={card}
                      columnId={column.id}
                      columns={allColumns}
                      today={today}
                      density={density}
                      spotlightState={
                        !spotlightAssignee
                          ? "none"
                          : card.assignee === spotlightAssignee
                            ? "active"
                            : "dimmed"
                      }
                      onEdit={onOpenEditCard}
                      onDelete={onDeleteCard}
                      onMoveToColumn={onMoveCardToColumn}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-[112px] items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] px-4 py-6 text-center text-xs font-medium text-[var(--text-muted)]">
                {isFiltered ? "No matching cards" : "Drop a card here"}
              </div>
            )}
          </SortableContext>
        </div>

        <div className="p-3 pt-1.5">
          {isQuickAdding ? (
            <form
              onSubmit={handleQuickSubmit}
              data-testid={`inline-add-form-${column.id}`}
              className="space-y-2 rounded-xl border border-[var(--accent)] bg-[var(--bg-card)] p-2.5"
            >
              <label htmlFor={quickTitleId} className="sr-only">
                Quick task title for {column.title}
              </label>
              <input
                ref={quickInputRef}
                id={quickTitleId}
                type="text"
                maxLength={120}
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                onKeyDown={handleQuickKeyDown}
                data-testid={`inline-add-input-${column.id}`}
                placeholder="Task title..."
                className="min-h-[36px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />

              <div className="flex items-center gap-1.5">
                <label htmlFor={quickAssigneeId} className="sr-only">
                  Responsible person
                </label>
                <select
                  id={quickAssigneeId}
                  value={quickAssignee}
                  onChange={(e) => setQuickAssignee(e.target.value)}
                  data-testid={`inline-add-assignee-${column.id}`}
                  className="min-h-[32px] min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2 py-1 text-xs font-medium text-[var(--text-primary)]"
                >
                  {BOARD_CONFIG.suggestedAssignees.map((person) => (
                    <option key={person} value={person}>
                      {person}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  data-testid={`inline-add-submit-${column.id}`}
                  className="min-h-[32px] rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={closeQuickAdd}
                  className="min-h-[32px] rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-pill)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAddCard(column)}
                data-testid={`add-card-${column.id}`}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)]"
              >
                <Plus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Add card</span>
              </button>

              <button
                type="button"
                onClick={() => setIsQuickAdding(true)}
                data-testid={`quick-inline-btn-${column.id}`}
                aria-label={`Quick add card to ${column.title}`}
                title="Quick inline add"
                className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quick</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
