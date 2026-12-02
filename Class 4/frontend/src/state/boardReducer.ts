import type { BoardState } from "@/types/kanban";

export type BoardAction =
  | { type: "RENAME_COLUMN"; columnId: string; title: string }
  | {
      type: "ADD_CARD";
      columnId: string;
      title: string;
      details: string;
      assignee: string;
      id?: string;
    }
  | { type: "DELETE_CARD"; cardId: string }
  | {
      type: "MOVE_CARD";
      cardId: string;
      targetColumnId: string;
      targetIndex?: number;
    };

/** Locate the column containing a given card id. */
export function findColumnByCardId(state: BoardState, cardId: string) {
  return state.columns.find((col) => col.cardIds.includes(cardId));
}

/** Pure state reducer enforcing the five fixed columns and minimal card shape. */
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
          [id]: { id, title, details, assignee },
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
  }
}
