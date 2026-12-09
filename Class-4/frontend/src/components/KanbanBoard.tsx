"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { BoardToolbar } from "@/components/BoardToolbar";
import { CardDialog, type CardDialogState, type CardFields } from "@/components/CardDialog";
import { ConfirmResetDialog } from "@/components/ConfirmResetDialog";
import { DashboardView } from "@/components/DashboardView";
import { HeaderBar, type WorkspaceView } from "@/components/HeaderBar";
import { KanbanCard } from "@/components/KanbanCard";
import { KanbanColumn } from "@/components/KanbanColumn";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { StageStrip } from "@/components/StageStrip";
import { StandupBar } from "@/components/StandupBar";
import { SwimlaneBoard } from "@/components/SwimlaneBoard";
import {
  UndoSnackbar,
  type DeletedCardSnapshot,
} from "@/components/UndoSnackbar";
import { THEME_OPTIONS } from "@/config/theme.config";
import {
  computeBoardMetrics,
  computeDeadlineMetrics,
  getActiveAssignees,
  listCards,
  matchesCardFilter,
  type CardFilter,
} from "@/lib/analytics";
import { getDueInfo } from "@/lib/dates";
import { applyColorSchemeMeta } from "@/lib/theme";
import { loadBoard, saveBoard } from "@/lib/boardApi";
import { supabase } from "@/lib/supabase";
import {
  createInitialHistory,
  findColumnByCardId,
  historyReducer,
} from "@/state/boardReducer";
import type {
  BoardDensity,
  BoardLayoutMode,
  BoardState,
  FocusFilter,
  KanbanCard as KanbanCardType,
  ThemePreference,
} from "@/types/kanban";

function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      el.isContentEditable)
  );
}

/** Scroll only near the very edge so the page does not drift away from the pointer. */
const AUTO_SCROLL = { threshold: { x: 0.15, y: 0.1 } };

const SCREEN_READER_INSTRUCTIONS = {
  draggable:
    "To pick up a card, press Space or Enter. Use the arrow keys to move it, Space or Enter to drop, and Escape to cancel. Press E to edit, Delete to remove, or a column number to move it.",
};

/**
 * Target what is under the pointer, else the column the dragged card overlaps most.
 * Column rects do not shift as cards move, so a card cannot ping-pong between columns.
 * Keyboard drags have no pointer and use the closest corners.
 */
const collisionDetection: CollisionDetection = (args) => {
  if (!args.pointerCoordinates) return closestCorners(args);
  const hits = pointerWithin(args);
  if (hits.length > 0) return hits;
  return rectIntersection({
    ...args,
    droppableContainers: args.droppableContainers.filter(
      (container) => container.data.current?.type === "column"
    ),
  });
};

function resolveDropTarget(board: BoardState, overId: string) {
  const directColumn = board.columns.find((col) => col.id === overId);
  if (directColumn) {
    return { column: directColumn, index: directColumn.cardIds.length };
  }
  const cardColumn = findColumnByCardId(board, overId);
  if (!cardColumn) return null;
  return { column: cardColumn, index: cardColumn.cardIds.indexOf(overId) };
}

/** Preview action for moving the active card to the target's column, when that differs. */
function crossColumnPreview(board: BoardState, activeId: string, overId: string) {
  const sourceColumn = findColumnByCardId(board, activeId);
  const target = resolveDropTarget(board, overId);
  if (!sourceColumn || !target || sourceColumn.id === target.column.id) return null;
  return {
    type: "PREVIEW_MOVE" as const,
    cardId: activeId,
    targetColumnId: target.column.id,
    targetIndex: target.index,
  };
}

function describeDropTarget(board: BoardState, overId: UniqueIdentifier) {
  const target = resolveDropTarget(board, String(overId));
  if (!target) return "the board";
  const total = target.column.cardIds.length;
  return target.index >= total
    ? `the end of ${target.column.title}`
    : `${target.column.title}, position ${target.index + 1} of ${total}`;
}

const FOCUS_ANNOUNCEMENTS: Record<FocusFilter, string> = {
  "": "Showing all tasks.",
  overdue: "Showing overdue tasks.",
  soon: "Showing tasks due in the next few days.",
  high: "Showing high priority tasks.",
};

/** `today` (YYYY-MM-DD) comes from the server so due labels match during hydration. */
export function KanbanBoard({ today, userEmail, userId, onSignOut }: { today: string; userEmail?: string; userId?: string; onSignOut?: () => void }) {
  const [history, dispatch] = useReducer(historyReducer, today, createInitialHistory);
  const state = history.present;
  const canUndo = history.past.length > 0;
  const dndId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dragSnapshotRef = useRef<BoardState | null>(null);
  const movedThisFrameRef = useRef(false);
  const pendingOverRef = useRef<string | null>(null);

  const [themePreference, setThemePreference] =
    useState<ThemePreference>("system");
  const [activeView, setActiveView] = useState<WorkspaceView>("board");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [focus, setFocus] = useState<FocusFilter>("");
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
  const hydratedRef = useRef(false);
  const [initializing, setInitializing] = useState(Boolean(userId));

  useEffect(() => {
    if (!userId) {
      setInitializing(false);
      return;
    }
    let cancelled = false;
    Promise.all([supabase.auth.getUser(), loadBoard(userId)])
      .then(([{ data }, saved]) => {
        if (cancelled) return;
        const savedTheme = data.user?.user_metadata?.theme_preference;
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          setThemePreference(savedTheme);
          applyColorSchemeMeta(savedTheme);
        }
        if (saved) dispatch({ type: "LOAD_STATE", state: saved });
        else void saveBoard(userId, history.present);
        hydratedRef.current = true;
        setInitializing(false);
      })
      .catch(() => {
        if (!cancelled) {
          hydratedRef.current = true;
          setInitializing(false);
        }
      });
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    if (!userId || !hydratedRef.current) return;
    void saveBoard(userId, state).catch(() => {
      setAnnouncement("Your change could not be saved. Please try again.");
    });
  }, [state, userId]);

  const handleUndo = useCallback(() => {
    dispatch({ type: "UNDO" });
    setDeletedSnapshot(null);
    setAnnouncement("Undid last change.");
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (dialogState || resetOpen || isTypingTarget(event.target)) return;

      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
        if (shortcutsOpen || !canUndo) return;
        event.preventDefault();
        handleUndo();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen((open) => !open);
      } else if (event.key === "/" && !shortcutsOpen && activeView === "board") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [activeView, canUndo, dialogState, handleUndo, resetOpen, shortcutsOpen]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleSelectTheme(preference: ThemePreference) {
    setThemePreference(preference);
    applyColorSchemeMeta(preference);
    if (userId) {
      void supabase.auth.updateUser({
        data: { theme_preference: preference },
      });
    }
    const label = THEME_OPTIONS.find((o) => o.value === preference)?.label;
    setAnnouncement(`Theme set to ${label}.`);
  }

  // Announcements must stay referentially stable; read the latest board via a ref.
  const latestStateRef = useRef(state);
  useEffect(() => {
    latestStateRef.current = state;
  });

  const announcements = useMemo<Announcements>(() => {
    const title = (id: UniqueIdentifier) =>
      latestStateRef.current.cards[String(id)]?.title ?? "card";
    const where = (id: UniqueIdentifier) => describeDropTarget(latestStateRef.current, id);
    return {
      onDragStart: ({ active }) =>
        `Picked up ${title(active.id)}. Use the arrow keys to move, Space to drop, Escape to cancel.`,
      onDragOver: ({ active, over }) =>
        over
          ? `${title(active.id)} is over ${where(over.id)}.`
          : `${title(active.id)} is no longer over a column.`,
      onDragEnd: ({ active, over }) =>
        over
          ? `Dropped ${title(active.id)} in ${where(over.id)}.`
          : `${title(active.id)} was dropped outside the board. Move canceled.`,
      onDragCancel: ({ active }) =>
        `Move canceled. ${title(active.id)} returned to its original position.`,
    };
  }, []);

  // At most one cross-column move per frame: layout settles before the next collision
  // check, and a target skipped meanwhile is applied on the next frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      movedThisFrameRef.current = false;
      const pendingOverId = pendingOverRef.current;
      pendingOverRef.current = null;
      if (!pendingOverId || !activeCardId) return;
      const action = crossColumnPreview(state, activeCardId, pendingOverId);
      if (action) {
        movedThisFrameRef.current = true;
        dispatch(action);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [state, activeCardId]);

  const accessibility = useMemo(
    () => ({ announcements, screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }),
    [announcements]
  );

  function handleDragStart(event: DragStartEvent) {
    dragSnapshotRef.current = state;
    setActiveCardId(String(event.active.id));
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || active.id === over.id) return;
    if (movedThisFrameRef.current) {
      pendingOverRef.current = String(over.id);
      return;
    }
    const action = crossColumnPreview(state, String(active.id), String(over.id));
    if (action) {
      movedThisFrameRef.current = true;
      dispatch(action);
    }
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const snapshot = dragSnapshotRef.current;
    dragSnapshotRef.current = null;
    pendingOverRef.current = null;
    setActiveCardId(null);
    if (!snapshot) return;
    if (!over) {
      dispatch({ type: "REVERT_TO", snapshot });
      return;
    }

    const target = resolveDropTarget(state, String(over.id));
    if (target && active.id !== over.id) {
      dispatch({
        type: "PREVIEW_MOVE",
        cardId: String(active.id),
        targetColumnId: target.column.id,
        targetIndex: target.index,
      });
    }
    dispatch({ type: "COMMIT_SNAPSHOT", snapshot });
  }

  function handleDragCancel() {
    if (dragSnapshotRef.current) {
      dispatch({ type: "REVERT_TO", snapshot: dragSnapshotRef.current });
    }
    dragSnapshotRef.current = null;
    pendingOverRef.current = null;
    setActiveCardId(null);
  }

  function handleRenameColumn(columnId: string, title: string) {
    dispatch({ type: "RENAME_COLUMN", columnId, title });
    setAnnouncement(`Renamed column to ${title}.`);
  }

  function handleCreateCard(input: CardFields & { columnId: string }) {
    dispatch({ type: "ADD_CARD", ...input });
    const col = state.columns.find((c) => c.id === input.columnId);
    setAnnouncement(`Added ${input.title.trim()} to ${col ? col.title : "column"}.`);
  }

  function handleQuickAddCard(columnId: string, title: string, assignee: string) {
    handleCreateCard({ columnId, title, details: "", assignee, priority: "medium", dueDate: "" });
  }

  function handleUpdateCard(input: CardFields & { cardId: string }) {
    dispatch({ type: "EDIT_CARD", ...input });
    setAnnouncement(`Updated ${input.title.trim()}.`);
  }

  function handleOpenEditCard(card: KanbanCardType, columnId: string) {
    const col = state.columns.find((c) => c.id === columnId);
    setDialogState({ mode: "edit", card, columnTitle: col ? col.title : "Board" });
  }

  function handleDeleteCard(cardId: string) {
    const card = state.cards[cardId];
    const sourceCol = findColumnByCardId(state, cardId);
    if (card && sourceCol) {
      setDeletedSnapshot({
        card,
        columnId: sourceCol.id,
        columnTitle: sourceCol.title,
        index: sourceCol.cardIds.indexOf(cardId),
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

  const handleDismissSnackbar = useCallback(() => setDeletedSnapshot(null), []);

  if (initializing) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm font-semibold text-[var(--text-secondary)]">
        Loading your workspace...
      </main>
    );
  }

  function handleMoveCardToColumn(cardId: string, targetColumnId: string) {
    const card = state.cards[cardId];
    const targetCol = state.columns.find((c) => c.id === targetColumnId);
    dispatch({ type: "MOVE_CARD", cardId, targetColumnId });
    if (card && targetCol) {
      setAnnouncement(`Moved ${card.title} to ${targetCol.title}.`);
    }
  }

  function handleResetBoard() {
    dispatch({ type: "RESET_BOARD", today });
    setSearchQuery("");
    setSelectedAssignee("");
    setFocus("");
    setDeletedSnapshot(null);
    setSpeakerIndex(0);
    setAnnouncement("Board reset to sample tasks. Press Control Z to undo.");
  }

  function handleSelectAssignee(assignee: string) {
    setSelectedAssignee(assignee);
    setAnnouncement(
      assignee ? `Filtered board to tasks assigned to ${assignee}.` : "Showing all people."
    );
  }

  function handleFilterFromDashboard(assignee: string) {
    setSearchQuery("");
    setFocus("");
    setActiveView("board");
    handleSelectAssignee(assignee);
  }

  function handleFocusChange(next: FocusFilter) {
    setFocus(next);
    setAnnouncement(FOCUS_ANNOUNCEMENTS[next]);
  }

  function handleFocusFromDashboard(next: FocusFilter) {
    setSearchQuery("");
    setSelectedAssignee("");
    setActiveView("board");
    handleFocusChange(next);
  }

  const activeCard = activeCardId ? state.cards[activeCardId] : null;
  const activeCardColumn = activeCardId
    ? findColumnByCardId(state, activeCardId)
    : undefined;
  const metrics = computeBoardMetrics(state);
  const deadlines = computeDeadlineMetrics(state, today);
  const cardEntries = listCards(state);
  const filter: CardFilter = { query: searchQuery, assignee: selectedAssignee, focus, today };
  const isOverdue = (card: KanbanCardType) =>
    getDueInfo(card.dueDate, today, false)?.status === "overdue";
  const assignees = getActiveAssignees(state);
  const speakers = assignees;
  const currentSpeakerIndex = Math.min(speakerIndex, speakers.length - 1);
  const spotlightAssignee = standupActive
    ? (speakers[currentSpeakerIndex] ?? null)
    : null;
  const speakerEntries = cardEntries.filter(({ card }) => card.assignee === spotlightAssignee);
  const speakerOverdueCount = speakerEntries.filter(
    ({ card, isDone }) => !isDone && isOverdue(card)
  ).length;
  const isFiltered = searchQuery.trim().length > 0 || selectedAssignee !== "" || focus !== "";
  const visibleCount = cardEntries.filter(({ card, isDone }) =>
    matchesCardFilter(card, filter, isDone)
  ).length;
  const doneColumnId = state.columns.at(-1)?.id;

  function handleToggleStandup() {
    const next = !standupActive;
    setStandupActive(next);
    setSpeakerIndex(0);
    setAnnouncement(
      next && speakers[0] ? `Standup started. ${speakers[0]} is speaking.` : "Standup ended."
    );
  }

  function handleStepSpeaker(step: 1 | -1) {
    const next = (currentSpeakerIndex + step + speakers.length) % speakers.length;
    setSpeakerIndex(next);
    setAnnouncement(`${speakers[next]} is speaking.`);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to board
      </a>

      <HeaderBar
        userEmail={userEmail}
        onSignOut={onSignOut}
        activeView={activeView}
        onSelectView={setActiveView}
        totalCards={metrics.totalCards}
        completionRate={metrics.completionRate}
        onQuickAdd={() => setDialogState({ mode: "create", column: state.columns[0] })}
        onResetBoard={() => setResetOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        canUndo={canUndo}
        onUndo={handleUndo}
        themePreference={themePreference}
        onSelectTheme={handleSelectTheme}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        <div role="tabpanel" aria-labelledby="tab-board" hidden={activeView !== "board"}>
          {activeView === "board" && (
            <>
              <BoardToolbar
                searchInputRef={searchInputRef}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                assignees={assignees}
                selectedAssignee={selectedAssignee}
                onSelectAssignee={handleSelectAssignee}
                focus={focus}
                focusCounts={{
                  overdue: deadlines.overdue,
                  soon: deadlines.dueToday + deadlines.dueSoon,
                  high: deadlines.highPriority,
                }}
                onFocusChange={handleFocusChange}
                visibleCount={visibleCount}
                totalCount={metrics.totalCards}
                onClearFilters={() => {
                  setSearchQuery("");
                  setSelectedAssignee("");
                  setFocus("");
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
                  activeSpeakerTaskCount={speakerEntries.length}
                  activeSpeakerOverdueCount={speakerOverdueCount}
                  onPrevSpeaker={() => handleStepSpeaker(-1)}
                  onNextSpeaker={() => handleStepSpeaker(1)}
                  onExit={handleToggleStandup}
                />
              )}

              {layoutMode === "swimlanes" ? (
                <SwimlaneBoard
                  state={state}
                  filter={filter}
                  density={density}
                  spotlightAssignee={spotlightAssignee}
                  onAddCardForAssignee={(column, assignee) =>
                    setDialogState({ mode: "create", column, defaultAssignee: assignee })
                  }
                  onEditCard={handleOpenEditCard}
                  onDeleteCard={handleDeleteCard}
                  onMoveCardToColumn={handleMoveCardToColumn}
                />
              ) : (
                <>
                  <StageStrip columns={state.columns} totalCards={metrics.totalCards} />

                  <DndContext
                    id={dndId}
                    sensors={sensors}
                    collisionDetection={collisionDetection}
                    autoScroll={AUTO_SCROLL}
                    accessibility={accessibility}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragCancel={handleDragCancel}
                  >
                    <div
                      data-testid="kanban-board"
                      className="-mx-4 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto scroll-px-4 px-4 pb-3 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 xl:flex"
                    >
                      {state.columns.map((column) => {
                        const allColumnCards = column.cardIds
                          .map((id) => state.cards[id])
                          .filter(Boolean);
                        const isDoneColumn = column.id === doneColumnId;
                        const filteredCards = isFiltered
                          ? allColumnCards.filter((card) =>
                              matchesCardFilter(card, filter, isDoneColumn)
                            )
                          : allColumnCards;
                        const overdueCount = isDoneColumn
                          ? 0
                          : allColumnCards.filter(isOverdue).length;
                        const columnAssignees = [
                          ...new Set(allColumnCards.map((card) => card.assignee)),
                        ];

                        return (
                          <KanbanColumn
                            key={column.id}
                            column={column}
                            cards={filteredCards}
                            totalColumnCount={allColumnCards.length}
                            overdueCount={overdueCount}
                            today={today}
                            columnAssignees={columnAssignees}
                            selectedAssignee={selectedAssignee}
                            isFiltered={isFiltered}
                            density={density}
                            spotlightAssignee={spotlightAssignee}
                            allColumns={state.columns}
                            onRenameColumn={handleRenameColumn}
                            onOpenAddCard={(col) => setDialogState({ mode: "create", column: col })}
                            onQuickAddCard={handleQuickAddCard}
                            onSelectAssignee={handleSelectAssignee}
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
                          today={today}
                          density={density}
                          onEdit={() => {}}
                          onDelete={() => {}}
                          onMoveToColumn={() => {}}
                          isOverlay
                        />
                      ) : null}
                    </DragOverlay>
                  </DndContext>
                </>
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
              today={today}
              onOpenBoard={() => setActiveView("board")}
              onFilterByAssignee={handleFilterFromDashboard}
              onFilterByFocus={handleFocusFromDashboard}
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

      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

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
