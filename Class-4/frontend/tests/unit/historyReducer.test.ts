import { describe, expect, it } from "vitest";
import {
  createInitialHistory,
  historyReducer,
} from "@/state/boardReducer";

describe("historyReducer", () => {
  it("records board changes and undoes them in reverse order", () => {
    let history = createInitialHistory("2026-12-09");
    const initial = history.present;

    history = historyReducer(history, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "Inbox",
    });
    history = historyReducer(history, { type: "DELETE_CARD", cardId: "card-1" });
    expect(history.past).toHaveLength(2);
    expect(history.present.cards["card-1"]).toBeUndefined();

    history = historyReducer(history, { type: "UNDO" });
    expect(history.present.cards["card-1"]).toBeDefined();
    expect(history.present.columns[0].title).toBe("Inbox");

    history = historyReducer(history, { type: "UNDO" });
    expect(history.present).toBe(initial);
    expect(historyReducer(history, { type: "UNDO" })).toBe(history);
  });

  it("ignores no-op actions so undo never stalls", () => {
    const history = createInitialHistory("2026-12-09");
    const next = historyReducer(history, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "   ",
    });
    expect(next).toBe(history);
  });

  it("records a drag as one step and reverts a canceled drag", () => {
    let history = createInitialHistory("2026-12-09");
    const snapshot = history.present;

    history = historyReducer(history, {
      type: "PREVIEW_MOVE",
      cardId: "card-1",
      targetColumnId: "col-todo",
    });
    history = historyReducer(history, {
      type: "PREVIEW_MOVE",
      cardId: "card-1",
      targetColumnId: "col-done",
    });
    expect(history.past).toHaveLength(0);

    history = historyReducer(history, { type: "COMMIT_SNAPSHOT", snapshot });
    expect(history.past).toEqual([snapshot]);
    expect(history.present.columns[4].cardIds).toContain("card-1");

    history = historyReducer(history, { type: "UNDO" });
    expect(history.present).toBe(snapshot);

    history = historyReducer(history, {
      type: "PREVIEW_MOVE",
      cardId: "card-2",
      targetColumnId: "col-review",
    });
    history = historyReducer(history, { type: "REVERT_TO", snapshot });
    expect(history.present).toBe(snapshot);
    expect(history.past).toHaveLength(0);
  });

  it("does not record a drop that changed nothing", () => {
    const history = createInitialHistory("2026-12-09");
    expect(
      historyReducer(history, {
        type: "COMMIT_SNAPSHOT",
        snapshot: history.present,
      })
    ).toBe(history);
  });
});
