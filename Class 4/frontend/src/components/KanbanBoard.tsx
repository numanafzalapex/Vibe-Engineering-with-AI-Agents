"use client";

import { useId, useReducer, useState, useSyncExternalStore } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { AddCardDialog } from "@/components/AddCardDialog";
import { HeaderBar } from "@/components/HeaderBar";
import { KanbanCard } from "@/components/KanbanCard";
import { KanbanColumn } from "@/components/KanbanColumn";
import { createInitialBoardState } from "@/config/board.config";
import {
  applyColorSchemeMeta,
  getSystemTheme,
  subscribeSystemTheme,
} from "@/lib/theme";
import { boardReducer, findColumnByCardId } from "@/state/boardReducer";
import type { KanbanColumn as KanbanColumnType, ThemeMode } from "@/types/kanban";

export function KanbanBoard() {
  const [state, dispatch] = useReducer(
    boardReducer,
    undefined,
    createInitialBoardState
  );
  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemTheme,
    (): ThemeMode => "light"
  );
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const theme = themeOverride ?? systemTheme;
  const dndId = useId();
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dialogColumn, setDialogColumn] = useState<KanbanColumnType | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleToggleTheme() {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setThemeOverride(next);
    applyColorSchemeMeta(next);
    setAnnouncement(`Switched to ${next === "dark" ? "Night" : "Day"} mode.`);
  }

  function resolveTargetColumnAndIndex(overId: string) {
    const directColumn = state.columns.find((col) => col.id === overId);
    if (directColumn) {
      return {
        column: directColumn,
        index: directColumn.cardIds.length,
      };
    }

    const cardColumn = findColumnByCardId(state, overId);
    if (!cardColumn) return null;

    return {
      column: cardColumn,
      index: cardColumn.cardIds.indexOf(overId),
    };
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const sourceColumn = findColumnByCardId(state, activeId);
    const target = resolveTargetColumnAndIndex(overId);
    if (!sourceColumn || !target) return;

    if (sourceColumn.id !== target.column.id) {
      dispatch({
        type: "MOVE_CARD",
        cardId: activeId,
        targetColumnId: target.column.id,
        targetIndex: target.index,
      });
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const sourceColumn = findColumnByCardId(state, activeId);
    const target = resolveTargetColumnAndIndex(overId);
    if (!sourceColumn || !target) return;

    if (sourceColumn.id === target.column.id && activeId !== overId) {
      dispatch({
        type: "MOVE_CARD",
        cardId: activeId,
        targetColumnId: target.column.id,
        targetIndex: target.index,
      });
    }

    const card = state.cards[activeId];
    if (card) {
      setAnnouncement(`Moved ${card.title} to ${target.column.title}.`);
    }
  }

  function handleRenameColumn(columnId: string, title: string) {
    dispatch({ type: "RENAME_COLUMN", columnId, title });
    setAnnouncement(`Renamed column to ${title}.`);
  }

  function handleAddCard(input: {
    columnId: string;
    title: string;
    details: string;
    assignee: string;
  }) {
    dispatch({ type: "ADD_CARD", ...input });
    const col = state.columns.find((c) => c.id === input.columnId);
    setAnnouncement(
      `Added ${input.title.trim()} to ${col ? col.title : "column"}.`
    );
  }

  function handleDeleteCard(cardId: string) {
    const card = state.cards[cardId];
    dispatch({ type: "DELETE_CARD", cardId });
    if (card) {
      setAnnouncement(`Deleted ${card.title}.`);
    }
  }

  function handleMoveCardToColumn(cardId: string, targetColumnId: string) {
    const card = state.cards[cardId];
    const targetCol = state.columns.find((c) => c.id === targetColumnId);
    dispatch({
      type: "MOVE_CARD",
      cardId,
      targetColumnId,
    });
    if (card && targetCol) {
      setAnnouncement(`Moved ${card.title} to ${targetCol.title}.`);
    }
  }

  const activeCard = activeCardId ? state.cards[activeCardId] : null;
  const activeCardColumn = activeCardId
    ? findColumnByCardId(state, activeCardId)
    : undefined;
  const totalCards = Object.keys(state.cards).length;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <HeaderBar
        totalCards={totalCards}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCardId(null)}
        >
          <div
            data-testid="kanban-board"
            className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            {state.columns.map((column) => {
              const columnCards = column.cardIds
                .map((id) => state.cards[id])
                .filter(Boolean);

              return (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  cards={columnCards}
                  allColumns={state.columns}
                  onRenameColumn={handleRenameColumn}
                  onOpenAddCard={setDialogColumn}
                  onDeleteCard={handleDeleteCard}
                  onMoveCardToColumn={handleMoveCardToColumn}
                />
              );
            })}
          </div>

          <DragOverlay>
            {activeCard && activeCardColumn ? (
              <KanbanCard
                card={activeCard}
                columnId={activeCardColumn.id}
                columns={state.columns}
                onDelete={() => {}}
                onMoveToColumn={() => {}}
                isOverlay
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      <AddCardDialog
        targetColumn={dialogColumn}
        onClose={() => setDialogColumn(null)}
        onAddCard={handleAddCard}
      />
    </div>
  );
}
