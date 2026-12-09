import { createInitialBoardState } from "@/config/board.config";
import type { BoardState, KanbanCard, Priority } from "@/types/kanban";

export type BoardAction =
  | { type: "RENAME_COLUMN"; columnId: string; title: string }
  | {
      type: "ADD_CARD";
      columnId: string;
      title: string;
      details: string;
      assignee: string;
      priority: Priority;
      dueDate: string;
      id?: string;
    }
  | {
      type: "EDIT_CARD";
      cardId: string;
      title: string;
      details: string;
      assignee: string;
      priority: Priority;
      dueDate: string;
    }
  | { type: "DELETE_CARD"; cardId: string }
  | {
      type: "RESTORE_CARD";
      card: KanbanCard;
      columnId: string;
      index: number;
    }
  | {
      type: "MOVE_CARD";
      cardId: string;
      targetColumnId: string;
      targetIndex?: number;
    }
  | { type: "RESET_BOARD"; today: string };

/** Locate the column containing a given card id. */
export function findColumnByCardId(state: BoardState, cardId: string) {
  return state.columns.find((col) => col.cardIds.includes(cardId));
}

/** Pure state reducer enforcing the five fixed columns and the card shape. */
export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case "RENAME_COLUMN": {
      const nextTitle = action.title.trim();
      if (!nextTitle) return state;

      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === action.columnId ? { ...col, title: nextTitle } : col
        ),
      };
    }

    case "ADD_CARD": {
      const title = action.title.trim();
      const details = action.details.trim();
      const assignee = action.assignee.trim();
      if (!title || !assignee) return state;

      const targetColumn = state.columns.find((c) => c.id === action.columnId);
      if (!targetColumn) return state;

      const id = action.id ?? crypto.randomUUID();
      return {
        columns: state.columns.map((col) =>
          col.id === action.columnId
            ? { ...col, cardIds: [...col.cardIds, id] }
            : col
        ),
        cards: {
          ...state.cards,
          [id]: {
            id,
            title,
            details,
            assignee,
            priority: action.priority,
            dueDate: action.dueDate,
          },
        },
      };
    }

    case "EDIT_CARD": {
      const existing = state.cards[action.cardId];
      if (!existing) return state;

      const title = action.title.trim();
      const details = action.details.trim();
      const assignee = action.assignee.trim();
      if (!title || !assignee) return state;

      return {
        ...state,
        cards: {
          ...state.cards,
          [action.cardId]: {
            ...existing,
            title,
            details,
            assignee,
            priority: action.priority,
            dueDate: action.dueDate,
          },
        },
      };
    }

    case "DELETE_CARD": {
      if (!state.cards[action.cardId]) return state;

      const restCards = { ...state.cards };
      delete restCards[action.cardId];

      return {
        columns: state.columns.map((col) =>
          col.cardIds.includes(action.cardId)
            ? {
                ...col,
                cardIds: col.cardIds.filter((id) => id !== action.cardId),
              }
            : col
        ),
        cards: restCards,
      };
    }

    case "RESTORE_CARD": {
      const targetCol = state.columns.find((c) => c.id === action.columnId);
      if (!targetCol || state.cards[action.card.id]) return state;

      const nextIds = [...targetCol.cardIds];
      const clamped = Math.max(0, Math.min(action.index, nextIds.length));
      nextIds.splice(clamped, 0, action.card.id);

      return {
        columns: state.columns.map((col) =>
          col.id === action.columnId ? { ...col, cardIds: nextIds } : col
        ),
        cards: {
          ...state.cards,
          [action.card.id]: action.card,
        },
      };
    }

    case "MOVE_CARD": {
      const sourceCol = findColumnByCardId(state, action.cardId);
      const targetCol = state.columns.find(
        (c) => c.id === action.targetColumnId
      );
      if (!sourceCol || !targetCol) return state;

      const sourceIndex = sourceCol.cardIds.indexOf(action.cardId);

      if (sourceCol.id === targetCol.id) {
        const nextIds = sourceCol.cardIds.filter((id) => id !== action.cardId);
        const rawIndex =
          action.targetIndex === undefined ? nextIds.length : action.targetIndex;
        const clamped = Math.max(0, Math.min(rawIndex, nextIds.length));
        if (clamped === sourceIndex) return state;

        nextIds.splice(clamped, 0, action.cardId);
        return {
          ...state,
          columns: state.columns.map((col) =>
            col.id === sourceCol.id ? { ...col, cardIds: nextIds } : col
          ),
        };
      }

      const nextTargetIds = [...targetCol.cardIds];
      const rawIndex =
        action.targetIndex === undefined
          ? nextTargetIds.length
          : action.targetIndex;
      const clamped = Math.max(0, Math.min(rawIndex, nextTargetIds.length));
      nextTargetIds.splice(clamped, 0, action.cardId);

      return {
        ...state,
        columns: state.columns.map((col) => {
          if (col.id === sourceCol.id) {
            return {
              ...col,
              cardIds: col.cardIds.filter((id) => id !== action.cardId),
            };
          }
          if (col.id === targetCol.id) {
            return { ...col, cardIds: nextTargetIds };
          }
          return col;
        }),
      };
    }

    case "RESET_BOARD": {
      return createInitialBoardState(action.today);
    }
  }
}

const HISTORY_LIMIT = 50;

export interface BoardHistory {
  past: BoardState[];
  present: BoardState;
}

export type HistoryAction =
  | BoardAction
  | { type: "LOAD_STATE"; state: BoardState }
  | { type: "UNDO" }
  | {
      type: "PREVIEW_MOVE";
      cardId: string;
      targetColumnId: string;
      targetIndex?: number;
    }
  | { type: "COMMIT_SNAPSHOT"; snapshot: BoardState }
  | { type: "REVERT_TO"; snapshot: BoardState };

export function createInitialHistory(today: string): BoardHistory {
  return { past: [], present: createInitialBoardState(today) };
}

/**
 * Undo history around boardReducer. Drag previews are transient; the drag is
 * recorded as a single step by committing the pre-drag snapshot on drop.
 */
export function historyReducer(
  history: BoardHistory,
  action: HistoryAction
): BoardHistory {
  switch (action.type) {
    case "LOAD_STATE":
      return { past: [], present: action.state };
    case "UNDO": {
      const previous = history.past.at(-1);
      if (!previous) return history;
      return { past: history.past.slice(0, -1), present: previous };
    }

    case "PREVIEW_MOVE": {
      const present = boardReducer(history.present, {
        ...action,
        type: "MOVE_CARD",
      });
      return present === history.present ? history : { ...history, present };
    }

    case "COMMIT_SNAPSHOT": {
      if (action.snapshot === history.present) return history;
      return {
        past: [...history.past, action.snapshot].slice(-HISTORY_LIMIT),
        present: history.present,
      };
    }

    case "REVERT_TO": {
      return { ...history, present: action.snapshot };
    }

    default: {
      const present = boardReducer(history.present, action);
      if (present === history.present) return history;
      return {
        past: [...history.past, history.present].slice(-HISTORY_LIMIT),
        present,
      };
    }
  }
}
