import { describe, expect, it } from "vitest";
import { createInitialBoardState } from "@/config/board.config";
import {
  computeBoardMetrics,
  computeFlowInsights,
  getActiveAssignees,
  groupCardsByAssignee,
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
    expect(amina).toMatchObject({
      assignee: "Amina Tariq",
      total: 2,
      doneCount: 1,
      activeCount: 1,
      sharePercent: 25,
    });
    expect(amina?.stageMix.map((stage) => [stage.id, stage.tone, stage.count])).toEqual([
      ["col-backlog", "slate", 0],
      ["col-todo", "blue", 0],
      ["col-progress", "amber", 1],
      ["col-review", "violet", 0],
      ["col-done", "green", 1],
    ]);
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

  it("groups cards into per-person swimlanes across all five columns", () => {
    const state = createInitialBoardState();
    const rows = groupCardsByAssignee(state, "", "");

    expect(rows.map((row) => row.assignee)).toEqual(getActiveAssignees(state));
    const amina = rows.find((row) => row.assignee === "Amina Tariq");
    expect(amina?.total).toBe(2);
    expect(amina?.stages).toHaveLength(5);
    expect(amina?.stages[2].cards.map((c) => c.id)).toEqual(["card-5"]);
    expect(amina?.stages[4].cards.map((c) => c.id)).toEqual(["card-8"]);

    expect(groupCardsByAssignee(state, "", "Clara Chen")).toHaveLength(1);
    const searched = groupCardsByAssignee(state, "telemetry", "");
    expect(searched).toHaveLength(1);
    expect(searched[0]).toMatchObject({ assignee: "Bilal Ahmed", total: 1 });
    expect(groupCardsByAssignee(state, "nonexistent", "")).toEqual([]);
  });

  it("reports healthy flow for the initial board and an info insight when empty", () => {
    let state = createInitialBoardState();
    expect(computeFlowInsights(state).map((i) => i.id)).toEqual(["healthy-flow"]);

    for (const id of Object.keys(state.cards)) {
      state = boardReducer(state, { type: "DELETE_CARD", cardId: id });
    }
    expect(computeFlowInsights(state).map((i) => i.id)).toEqual(["empty-board"]);
  });

  it("flags WIP overload, a growing review queue, and workload imbalance", () => {
    let state = createInitialBoardState();
    state = boardReducer(state, {
      type: "MOVE_CARD",
      cardId: "card-1",
      targetColumnId: "col-progress",
    });
    expect(computeFlowInsights(state).map((i) => i.id)).toContain("wip-overload");

    state = createInitialBoardState();
    for (const cardId of ["card-5", "card-6"]) {
      state = boardReducer(state, {
        type: "MOVE_CARD",
        cardId,
        targetColumnId: "col-review",
      });
    }
    expect(computeFlowInsights(state).map((i) => i.id)).toContain("review-queue");

    state = createInitialBoardState();
    for (const cardId of ["card-3", "card-4"]) {
      const card = state.cards[cardId];
      state = boardReducer(state, {
        type: "EDIT_CARD",
        cardId,
        title: card.title,
        details: card.details,
        assignee: "Bilal Ahmed",
      });
    }
    const workload = computeFlowInsights(state).find(
      (i) => i.actionType === "filter_assignee"
    );
    expect(workload).toMatchObject({
      id: "workload-Bilal Ahmed",
      assignee: "Bilal Ahmed",
    });
  });
});
