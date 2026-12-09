"use client";

import { Plus } from "lucide-react";
import { KanbanCard } from "@/components/KanbanCard";
import { TONE_STYLES } from "@/config/theme.config";
import { groupCardsByAssignee } from "@/lib/analytics";
import { getAssigneeTone, getInitials } from "@/lib/initials";
import type {
  BoardDensity,
  BoardState,
  KanbanCard as KanbanCardType,
  KanbanColumn,
} from "@/types/kanban";

interface SwimlaneBoardProps {
  state: BoardState;
  searchQuery: string;
  selectedAssignee: string;
  density: BoardDensity;
  spotlightAssignee: string | null;
  onAddCardForAssignee: (column: KanbanColumn, assignee: string) => void;
  onEditCard: (card: KanbanCardType, columnId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onMoveCardToColumn: (cardId: string, targetColumnId: string) => void;
}

export function SwimlaneBoard({
  state,
  searchQuery,
  selectedAssignee,
  density,
  spotlightAssignee,
  onAddCardForAssignee,
  onEditCard,
  onDeleteCard,
  onMoveCardToColumn,
}: SwimlaneBoardProps) {
  const rows = groupCardsByAssignee(state, searchQuery, selectedAssignee);

  if (rows.length === 0) {
    return (
      <div
        data-testid="swimlane-empty"
        className="kanban-surface rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-12 text-center text-sm text-[var(--text-muted)]"
      >
        No matching cards to group into swimlanes.
      </div>
    );
  }

  return (
    <div data-testid="swimlane-board" className="space-y-4">
      {rows.map((row) => {
        const tone = getAssigneeTone(row.assignee);
        const avatarStyle = TONE_STYLES[tone].avatarClass;
        const spotlightState = !spotlightAssignee
          ? "none"
          : row.assignee === spotlightAssignee
            ? "active"
            : "dimmed";

        return (
          <section
            key={row.assignee}
            aria-label={`Swimlane for ${row.assignee}`}
            data-testid={`swimlane-${row.assignee}`}
            className={`kanban-surface overflow-hidden rounded-2xl border bg-[var(--bg-column)] ${
              spotlightState === "active"
                ? "border-[var(--tone-cobalt)] ring-2 ring-[var(--tone-cobalt)]"
                : "border-[var(--border-subtle)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${avatarStyle}`}
                >
                  {getInitials(row.assignee)}
                </span>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {row.assignee}
                </h2>
                <span className="rounded-full bg-[var(--bg-pill)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                  {row.total} {row.total === 1 ? "task" : "tasks"}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAddCardForAssignee(state.columns[0], row.assignee)
                }
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs font-semibold text-[var(--tone-cobalt)] transition-colors hover:border-[var(--tone-cobalt)] hover:bg-[var(--tone-cobalt-soft)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add task</span>
              </button>
            </div>

            <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] md:grid-cols-5 md:divide-x md:divide-y-0">
              {row.stages.map(({ column, cards }) => {
                const colTone = TONE_STYLES[column.tone];
                return (
                  <div key={column.id} className="min-w-0 p-3">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 shrink-0 rounded-full ${colTone.accentBarClass}`}
                        />
                        <span className="truncate text-xs font-bold text-[var(--text-secondary)]">
                          {column.title}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                        {cards.length}
                      </span>
                    </div>

                    {cards.length > 0 ? (
                      <ul
                        className={`flex flex-col ${
                          density === "compact" ? "gap-2" : "gap-2.5"
                        }`}
                      >
                        {cards.map((card) => (
                          <li key={card.id}>
                            <KanbanCard
                              card={card}
                              columnId={column.id}
                              columns={state.columns}
                              density={density}
                              spotlightState={spotlightState}
                              disableDrag
                              onEdit={onEditCard}
                              onDelete={onDeleteCard}
                              onMoveToColumn={onMoveCardToColumn}
                            />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="rounded-lg border border-dashed border-[var(--border-subtle)] py-4 text-center text-[11px] text-[var(--text-muted)]">
                        Empty
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
