"use client";

import {
  useCallback,
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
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
import { BoardToolbar } from "@/components/BoardToolbar";
import { CardDialog, type CardDialogState } from "@/components/CardDialog";
import { ConfirmResetDialog } from "@/components/ConfirmResetDialog";
import { DashboardView } from "@/components/DashboardView";
import { HeaderBar, type WorkspaceView } from "@/components/HeaderBar";
import { KanbanCard } from "@/components/KanbanCard";
import { KanbanColumn } from "@/components/KanbanColumn";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { StandupBar } from "@/components/StandupBar";
import { SwimlaneBoard } from "@/components/SwimlaneBoard";
import {
  UndoSnackbar,
  type DeletedCardSnapshot,
} from "@/components/UndoSnackbar";
import { createInitialBoardState } from "@/config/board.config";
import {
  computeBoardMetrics,
  getActiveAssignees,
  matchesCardFilter,
} from "@/lib/analytics";
import {
  applyColorSchemeMeta,
  getSystemTheme,
  subscribeSystemTheme,
} from "@/lib/theme";
import { boardReducer, findColumnByCardId } from "@/state/boardReducer";
import type {
  BoardDensity,
  BoardLayoutMode,
  KanbanCard as KanbanCardType,
  ThemeMode,
} from "@/types/kanban";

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
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activeView, setActiveView] = useState<WorkspaceView>("board");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dialogState, setDialogState] = useState<CardDialogState | null>(null);
  const [deletedSnapshot, setDeletedSnapshot] =
    useState<DeletedCardSnapshot | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [layoutMode, setLayoutMode] = useState<BoardLayoutMode>("columns");
  const [density, setDensity] = useState<BoardDensity>("comfortable");
  const [standupActive, setStandupActive] = useState(false);
  const [speakerIndex, setSpeakerIndex] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== "/" && event.key !== "?") return;
      if (dialogState || resetOpen) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen((open) => !open);
        return;
      }
      if (shortcutsOpen || activeView !== "board") return;
      event.preventDefault();
      searchInputRef.current?.focus();
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [activeView, dialogState, resetOpen, shortcutsOpen]);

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

  function handleCreateCard(input: {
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

  function handleQuickAddCard(
    columnId: string,
    title: string,
    assignee: string
  ) {
    handleCreateCard({ columnId, title, details: "", assignee });
  }

  function handleUpdateCard(input: {
    cardId: string;
    title: string;
    details: string;
    assignee: string;
  }) {
    dispatch({ type: "EDIT_CARD", ...input });
    setAnnouncement(`Updated ${input.title.trim()}.`);
  }

  function handleOpenEditCard(card: KanbanCardType, columnId: string) {
    const col = state.columns.find((c) => c.id === columnId);
    setDialogState({
      mode: "edit",
      card,
      columnTitle: col ? col.title : "Board",
    });
  }

  function handleDeleteCard(cardId: string) {
    const card = state.cards[cardId];
    const sourceCol = findColumnByCardId(state, cardId);
    if (card && sourceCol) {
      const index = sourceCol.cardIds.indexOf(cardId);
      setDeletedSnapshot({
        card,
        columnId: sourceCol.id,
        columnTitle: sourceCol.title,
        index,
      });
      setAnnouncement(`Deleted ${card.title}. Undo available.`);
    }
    dispatch({ type: "DELETE_CARD", cardId });
  }

  function handleUndoDelete() {
    if (!deletedSnapshot) return;
    dispatch({
      type: "RESTORE_CARD",
      card: deletedSnapshot.card,
      columnId: deletedSnapshot.columnId,
      index: deletedSnapshot.index,
    });
    setAnnouncement(
      `Restored ${deletedSnapshot.card.title} to ${deletedSnapshot.columnTitle}.`
    );
    setDeletedSnapshot(null);
  }

  const handleDismissSnackbar = useCallback(() => {
    setDeletedSnapshot(null);
  }, []);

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

  function handleResetBoard() {
    dispatch({ type: "RESET_BOARD" });
    setSearchQuery("");
    setSelectedAssignee("");
    setDeletedSnapshot(null);
    setSpeakerIndex(0);
    setAnnouncement("Board reset to sample tasks.");
  }

  function handleFilterFromDashboard(assignee: string) {
    setSearchQuery("");
    setSelectedAssignee(assignee);
    setActiveView("board");
    setAnnouncement(`Filtered board to tasks assigned to ${assignee}.`);
  }

  const activeCard = activeCardId ? state.cards[activeCardId] : null;
  const activeCardColumn = activeCardId
    ? findColumnByCardId(state, activeCardId)
    : undefined;
  const metrics = computeBoardMetrics(state);
  const assignees = getActiveAssignees(state);
  const speakers = assignees;
  const currentSpeakerIndex = Math.min(speakerIndex, speakers.length - 1);
  const spotlightAssignee = standupActive
    ? (speakers[currentSpeakerIndex] ?? null)
    : null;
  const speakerTaskCount = spotlightAssignee
    ? Object.values(state.cards).filter(
        (card) => card.assignee === spotlightAssignee
      ).length
    : 0;

  function handleToggleStandup() {
    const next = !standupActive;
    setStandupActive(next);
    setSpeakerIndex(0);
    setAnnouncement(
      next && speakers[0]
        ? `Standup started. ${speakers[0]} is speaking.`
        : "Standup ended."
    );
  }

  function handleStepSpeaker(step: 1 | -1) {
    const next = (currentSpeakerIndex + step + speakers.length) % speakers.length;
    setSpeakerIndex(next);
    setAnnouncement(`${speakers[next]} is speaking.`);
  }
  const isFiltered = searchQuery.trim().length > 0 || selectedAssignee !== "";
  const visibleCount = Object.values(state.cards).filter((card) =>
    matchesCardFilter(card, searchQuery, selectedAssignee)
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <HeaderBar
        activeView={activeView}
        onSelectView={setActiveView}
        totalCards={metrics.totalCards}
        completionRate={metrics.completionRate}
        onQuickAdd={() =>
          setDialogState({ mode: "create", column: state.columns[0] })
        }
        onResetBoard={() => setResetOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        <div
          role="tabpanel"
          aria-labelledby="tab-board"
          hidden={activeView !== "board"}
        >
          {activeView === "board" && (
            <>
              <BoardToolbar
                searchInputRef={searchInputRef}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                assignees={assignees}
                selectedAssignee={selectedAssignee}
                onSelectAssignee={setSelectedAssignee}
                visibleCount={visibleCount}
                totalCount={metrics.totalCards}
                onClearFilters={() => {
                  setSearchQuery("");
                  setSelectedAssignee("");
                }}
                layoutMode={layoutMode}
                onLayoutChange={setLayoutMode}
                density={density}
                onDensityChange={setDensity}
                standupActive={standupActive}
                onToggleStandup={handleToggleStandup}
              />

              {standupActive && (
                <StandupBar
                  speakers={speakers}
                  speakerIndex={currentSpeakerIndex}
                  activeSpeakerTaskCount={speakerTaskCount}
                  onPrevSpeaker={() => handleStepSpeaker(-1)}
                  onNextSpeaker={() => handleStepSpeaker(1)}
                  onExit={handleToggleStandup}
                />
              )}

              {layoutMode === "swimlanes" ? (
                <SwimlaneBoard
                  state={state}
                  searchQuery={searchQuery}
                  selectedAssignee={selectedAssignee}
                  density={density}
                  spotlightAssignee={spotlightAssignee}
                  onAddCardForAssignee={(column, assignee) =>
                    setDialogState({
                      mode: "create",
                      column,
                      defaultAssignee: assignee,
                    })
                  }
                  onEditCard={handleOpenEditCard}
                  onDeleteCard={handleDeleteCard}
                  onMoveCardToColumn={handleMoveCardToColumn}
                />
              ) : (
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
                      const allColumnCards = column.cardIds
                        .map((id) => state.cards[id])
                        .filter(Boolean);
                      const filteredCards = isFiltered
                        ? allColumnCards.filter((card) =>
                            matchesCardFilter(card, searchQuery, selectedAssignee)
                          )
                        : allColumnCards;

                      return (
                        <KanbanColumn
                          key={column.id}
                          column={column}
                          cards={filteredCards}
                          totalColumnCount={allColumnCards.length}
                          isFiltered={isFiltered}
                          density={density}
                          spotlightAssignee={spotlightAssignee}
                          allColumns={state.columns}
                          onRenameColumn={handleRenameColumn}
                          onOpenAddCard={(col) =>
                            setDialogState({ mode: "create", column: col })
                          }
                          onQuickAddCard={handleQuickAddCard}
                          onOpenEditCard={handleOpenEditCard}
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
                        density={density}
                        onEdit={() => {}}
                        onDelete={() => {}}
                        onMoveToColumn={() => {}}
                        isOverlay
                      />
                    ) : null}
                  </DragOverlay>
                </DndContext>
              )}
            </>
          )}
        </div>

        <div
          role="tabpanel"
          aria-labelledby="tab-dashboard"
          hidden={activeView !== "dashboard"}
        >
          {activeView === "dashboard" && (
            <DashboardView
              state={state}
              onOpenBoard={() => setActiveView("board")}
              onFilterByAssignee={handleFilterFromDashboard}
            />
          )}
        </div>
      </main>

      <CardDialog
        dialogState={dialogState}
        onClose={() => setDialogState(null)}
        onCreateCard={handleCreateCard}
        onUpdateCard={handleUpdateCard}
      />

      <ShortcutsDialog
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <ConfirmResetDialog
        open={resetOpen}
        totalCards={metrics.totalCards}
        onClose={() => setResetOpen(false)}
        onConfirmReset={handleResetBoard}
      />

      <UndoSnackbar
        deletedInfo={deletedSnapshot}
        suppressed={dialogState !== null || shortcutsOpen || resetOpen}
        onUndo={handleUndoDelete}
        onDismiss={handleDismissSnackbar}
      />
    </div>
  );
}
