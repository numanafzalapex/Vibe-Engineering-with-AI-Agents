import { describe, expect, it } from "vitest";
import { createInitialBoardState } from "@/config/board.config";
import { boardReducer, findColumnByCardId } from "@/state/boardReducer";

describe("boardReducer", () => {
  it("initializes with exactly 5 fixed columns and realistic dummy cards", () => {
    const state = createInitialBoardState();
    expect(state.columns).toHaveLength(5);
    expect(Object.keys(state.cards).length).toBeGreaterThan(0);
    for (const card of Object.values(state.cards)) {
      expect(card.title.trim().length).toBeGreaterThan(0);
      expect(card.assignee.trim().length).toBeGreaterThan(0);
    }
  });

  it("renames a column and trims surrounding whitespace", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "  Discovery Queue  ",
    });

    expect(next.columns).toHaveLength(5);
    expect(next.columns[0].title).toBe("Discovery Queue");
    expect(initial.columns[0].title).toBe("Backlog");
  });

  it("ignores empty or whitespace-only column renames", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "   ",
    });
    expect(next).toBe(initial);
  });

  it("adds a new card with title, details, assignee, priority, and due date", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "ADD_CARD",
      priority: "high",
      dueDate: "2026-12-20",
      columnId: "col-todo",
      id: "card-custom-1",
      title: "  Write API docs  ",
      details: "  Cover authentication-free endpoints  ",
      assignee: "  Clara Chen ",
    });

    expect(next.cards["card-custom-1"]).toEqual({
      id: "card-custom-1",
      title: "Write API docs",
      details: "Cover authentication-free endpoints",
      assignee: "Clara Chen",
      priority: "high",
      dueDate: "2026-12-20",
    });
    const todoCol = next.columns.find((c) => c.id === "col-todo");
    expect(todoCol?.cardIds).toContain("card-custom-1");
  });

  it("ignores ADD_CARD when title or assignee is blank or column is invalid", () => {
    const initial = createInitialBoardState();
    expect(
      boardReducer(initial, {
        type: "ADD_CARD",
        priority: "high",
        dueDate: "2026-12-20",
        columnId: "col-todo",
        title: "   ",
        details: "Details",
        assignee: "Amina Tariq",
      })
    ).toBe(initial);

    expect(
      boardReducer(initial, {
        type: "ADD_CARD",
        priority: "high",
        dueDate: "2026-12-20",
        columnId: "col-todo",
        title: "Valid title",
        details: "Details",
        assignee: "  ",
      })
    ).toBe(initial);

    expect(
      boardReducer(initial, {
        type: "ADD_CARD",
        priority: "high",
        dueDate: "2026-12-20",
        columnId: "col-missing",
        title: "Valid title",
        details: "Details",
        assignee: "Amina Tariq",
      })
    ).toBe(initial);
  });

  it("edits every card field while keeping its column position", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "EDIT_CARD",
      priority: "high",
      dueDate: "2026-12-20",
      cardId: "card-1",
      title: "  Refine telemetry schema  ",
      details: "  Add p95 latency alerts  ",
      assignee: "  Elena Vance ",
    });

    expect(next.cards["card-1"]).toEqual({
      id: "card-1",
      title: "Refine telemetry schema",
      details: "Add p95 latency alerts",
      assignee: "Elena Vance",
      priority: "high",
      dueDate: "2026-12-20",
    });
    expect(next.columns[0].cardIds[0]).toBe("card-1");
  });

  it("ignores EDIT_CARD when card is missing or required fields are blank", () => {
    const initial = createInitialBoardState();
    expect(
      boardReducer(initial, {
        type: "EDIT_CARD",
        priority: "high",
        dueDate: "2026-12-20",
        cardId: "missing-id",
        title: "Updated",
        details: "Details",
        assignee: "Amina Tariq",
      })
    ).toBe(initial);

    expect(
      boardReducer(initial, {
        type: "EDIT_CARD",
        priority: "high",
        dueDate: "2026-12-20",
        cardId: "card-1",
        title: "   ",
        details: "Details",
        assignee: "Amina Tariq",
      })
    ).toBe(initial);
  });

  it("deletes a card from both its column and the cards map", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "DELETE_CARD",
      cardId: "card-3",
    });

    expect(next.cards["card-3"]).toBeUndefined();
    expect(findColumnByCardId(next, "card-3")).toBeUndefined();
    expect(next.columns).toHaveLength(5);
  });

  it("restores a deleted card at its original column and index", () => {
    const initial = createInitialBoardState();
    const deletedCard = initial.cards["card-1"];
    const afterDelete = boardReducer(initial, {
      type: "DELETE_CARD",
      cardId: "card-1",
    });
    const afterRestore = boardReducer(afterDelete, {
      type: "RESTORE_CARD",
      card: deletedCard,
      columnId: "col-backlog",
      index: 0,
    });

    expect(afterRestore.cards["card-1"]).toEqual(deletedCard);
    expect(afterRestore.columns[0].cardIds[0]).toBe("card-1");
  });

  it("ignores DELETE_CARD for unknown card ids", () => {
    const initial = createInitialBoardState();
    expect(
      boardReducer(initial, { type: "DELETE_CARD", cardId: "non-existent" })
    ).toBe(initial);
  });

  it("moves a card across columns at a specific target index", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "MOVE_CARD",
      cardId: "card-1",
      targetColumnId: "col-done",
      targetIndex: 0,
    });

    const sourceCol = next.columns.find((c) => c.id === "col-backlog");
    const destCol = next.columns.find((c) => c.id === "col-done");

    expect(sourceCol?.cardIds).not.toContain("card-1");
    expect(destCol?.cardIds[0]).toBe("card-1");
    expect(destCol?.cardIds).toEqual(["card-1", "card-8"]);
  });

  it("reorders a card within the same column and clamps out-of-range indices", () => {
    const initial = createInitialBoardState();
    const next = boardReducer(initial, {
      type: "MOVE_CARD",
      cardId: "card-1",
      targetColumnId: "col-backlog",
      targetIndex: 99,
    });

    const col = next.columns.find((c) => c.id === "col-backlog");
    expect(col?.cardIds).toEqual(["card-2", "card-1"]);
  });

  it("appends a card to the end when targetIndex is omitted and resets board cleanly", () => {
    const initial = createInitialBoardState();
    const moved = boardReducer(initial, {
      type: "MOVE_CARD",
      cardId: "card-1",
      targetColumnId: "col-done",
    });

    const destCol = moved.columns.find((c) => c.id === "col-done");
    expect(destCol?.cardIds).toEqual(["card-8", "card-1"]);

    const reset = boardReducer(moved, { type: "RESET_BOARD", today: "2026-12-09" });
    expect(reset).toEqual(createInitialBoardState("2026-12-09"));
  });
});
