import { describe, expect, it } from "vitest";
import { createInitialBoardState } from "@/config/board.config";
import {
  computeBoardMetrics,
  getActiveAssignees,
  matchesCardFilter,
} from "@/lib/analytics";
import { boardReducer } from "@/state/boardReducer";

describe("analytics helpers", () => {
  it("computes accurate metrics from the initial board state", () => {
    const state = createInitialBoardState();
    const metrics = computeBoardMetrics(state);

    expect(metrics.totalCards).toBe(8);
    expect(metrics.doneCount).toBe(1);
    expect(metrics.completionRate).toBe(13);
    expect(metrics.inProgressTitle).toBe("In Progress");
    expect(metrics.inProgressCount).toBe(2);
    expect(metrics.contributorCount).toBe(5);
    expect(metrics.avgCardsPerContributor).toBe(1.6);
    expect(metrics.stageBreakdown).toHaveLength(5);

    const amina = metrics.workloadByAssignee.find(
      (entry) => entry.assignee === "Amina Tariq"
    );
    expect(amina).toEqual({
      assignee: "Amina Tariq",
      total: 2,
      doneCount: 1,
      activeCount: 1,
      sharePercent: 25,
    });
  });

  it("updates metrics dynamically when columns are renamed or cards are moved", () => {
    let state = createInitialBoardState();
    state = boardReducer(state, {
      type: "RENAME_COLUMN",
      columnId: "col-progress",
      title: "Building",
    });
    state = boardReducer(state, {
      type: "MOVE_CARD",
      cardId: "card-1",
      targetColumnId: "col-done",
    });

    const metrics = computeBoardMetrics(state);
    expect(metrics.inProgressTitle).toBe("Building");
    expect(metrics.doneCount).toBe(2);
    expect(metrics.completionRate).toBe(25);
  });

  it("handles an empty board safely without division-by-zero", () => {
    let state = createInitialBoardState();
    for (const id of Object.keys(state.cards)) {
      state = boardReducer(state, { type: "DELETE_CARD", cardId: id });
    }

    const metrics = computeBoardMetrics(state);
    expect(metrics.totalCards).toBe(0);
    expect(metrics.completionRate).toBe(0);
    expect(metrics.avgCardsPerContributor).toBe(0);
    expect(metrics.workloadByAssignee).toEqual([]);
  });

  it("filters cards by search query and assignee cleanly", () => {
    const state = createInitialBoardState();
    const card = state.cards["card-1"];

    expect(matchesCardFilter(card, "", "")).toBe(true);
    expect(matchesCardFilter(card, "telemetry", "")).toBe(true);
    expect(matchesCardFilter(card, "checkout", "")).toBe(true);
    expect(matchesCardFilter(card, "BILAL", "")).toBe(true);
    expect(matchesCardFilter(card, "telemetry", "Elena Vance")).toBe(false);
    expect(matchesCardFilter(card, "nonexistent", "")).toBe(false);
    expect(getActiveAssignees(state)).toEqual([
      "Amina Tariq",
      "Bilal Ahmed",
      "Clara Chen",
      "David Kim",
      "Elena Vance",
    ]);
  });
});
