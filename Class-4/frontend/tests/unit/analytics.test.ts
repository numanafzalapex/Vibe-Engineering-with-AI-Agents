import { describe, expect, it } from "vitest";
import { createInitialBoardState } from "@/config/board.config";
import {
  computeBoardMetrics,
  computeDeadlineMetrics,
  computeFlowInsights,
  getActiveAssignees,
  groupCardsByAssignee,
  matchesCardFilter,
  type CardFilter,
} from "@/lib/analytics";
import { boardReducer } from "@/state/boardReducer";
import type { FocusFilter } from "@/types/kanban";

const TODAY = "2026-12-09";

function filter(query = "", assignee = "", focus: FocusFilter = ""): CardFilter {
  return { query, assignee, focus, today: TODAY };
}

describe("analytics helpers", () => {
  it("computes accurate metrics from the initial board state", () => {
    const state = createInitialBoardState(TODAY);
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
    let state = createInitialBoardState(TODAY);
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
    let state = createInitialBoardState(TODAY);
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
    const state = createInitialBoardState(TODAY);
    const card = state.cards["card-1"];

    expect(matchesCardFilter(card, filter(), false)).toBe(true);
    expect(matchesCardFilter(card, filter("telemetry"), false)).toBe(true);
    expect(matchesCardFilter(card, filter("checkout"), false)).toBe(true);
    expect(matchesCardFilter(card, filter("BILAL"), false)).toBe(true);
    expect(matchesCardFilter(card, filter("telemetry", "Elena Vance"), false)).toBe(false);
    expect(matchesCardFilter(card, filter("nonexistent"), false)).toBe(false);
    expect(getActiveAssignees(state)).toEqual([
      "Amina Tariq",
      "Bilal Ahmed",
      "Clara Chen",
      "David Kim",
      "Elena Vance",
    ]);
  });

  it("groups cards into per-person swimlanes across all five columns", () => {
    const state = createInitialBoardState(TODAY);
    const rows = groupCardsByAssignee(state, filter());

    expect(rows.map((row) => row.assignee)).toEqual(getActiveAssignees(state));
    const amina = rows.find((row) => row.assignee === "Amina Tariq");
    expect(amina?.total).toBe(2);
    expect(amina?.stages).toHaveLength(5);
    expect(amina?.stages[2].cards.map((c) => c.id)).toEqual(["card-5"]);
    expect(amina?.stages[4].cards.map((c) => c.id)).toEqual(["card-8"]);

    expect(groupCardsByAssignee(state, filter("", "Clara Chen"))).toHaveLength(1);
    const searched = groupCardsByAssignee(state, filter("telemetry"));
    expect(searched).toHaveLength(1);
    expect(searched[0]).toMatchObject({ assignee: "Bilal Ahmed", total: 1 });
    expect(groupCardsByAssignee(state, filter("nonexistent"))).toEqual([]);
  });

  it("flags overdue work, reports healthy flow without it, and informs when empty", () => {
    let state = createInitialBoardState(TODAY);
    const [overdue] = computeFlowInsights(state, TODAY);
    expect(overdue).toMatchObject({
      id: "overdue",
      title: "2 tasks are overdue",
      actionType: "filter_focus",
      focus: "overdue",
    });
    expect(overdue.detail).toContain("Optimize image pipeline");

    expect(computeFlowInsights(state, "2026-12-01").map((i) => i.id)).toEqual([
      "healthy-flow",
    ]);

    for (const id of Object.keys(state.cards)) {
      state = boardReducer(state, { type: "DELETE_CARD", cardId: id });
    }
    expect(computeFlowInsights(state, TODAY).map((i) => i.id)).toEqual(["empty-board"]);
  });

  it("computes deadline metrics for open work, soonest first", () => {
    const deadlines = computeDeadlineMetrics(createInitialBoardState(TODAY), TODAY);
    expect(deadlines).toMatchObject({
      overdue: 2,
      dueToday: 1,
      dueSoon: 1,
      noDate: 1,
      highPriority: 3,
    });
    expect(deadlines.upcoming.map((entry) => entry.card.id)).toEqual([
      "card-5",
      "card-7",
      "card-6",
      "card-3",
      "card-4",
      "card-1",
    ]);
  });

  it("filters by overdue, due soon, and high priority focus", () => {
    const { cards } = createInitialBoardState(TODAY);
    const overdue = filter("", "", "overdue");
    const soon = filter("", "", "soon");
    const high = filter("", "", "high");

    expect(matchesCardFilter(cards["card-5"], overdue, false)).toBe(true);
    expect(matchesCardFilter(cards["card-3"], overdue, false)).toBe(false);
    expect(matchesCardFilter(cards["card-8"], overdue, true)).toBe(false);
    expect(matchesCardFilter(cards["card-6"], soon, false)).toBe(true);
    expect(matchesCardFilter(cards["card-3"], soon, false)).toBe(true);
    expect(matchesCardFilter(cards["card-4"], soon, false)).toBe(false);
    expect(matchesCardFilter(cards["card-2"], soon, false)).toBe(false);
    expect(matchesCardFilter(cards["card-3"], high, false)).toBe(true);
    expect(matchesCardFilter(cards["card-4"], high, false)).toBe(false);
  });

  it("flags WIP overload, a growing review queue, and workload imbalance", () => {
    let state = createInitialBoardState(TODAY);
    state = boardReducer(state, {
      type: "MOVE_CARD",
      cardId: "card-1",
      targetColumnId: "col-progress",
    });
    expect(computeFlowInsights(state, TODAY).map((i) => i.id)).toContain("wip-overload");

    state = createInitialBoardState(TODAY);
    for (const cardId of ["card-5", "card-6"]) {
      state = boardReducer(state, {
        type: "MOVE_CARD",
        cardId,
        targetColumnId: "col-review",
      });
    }
    expect(computeFlowInsights(state, TODAY).map((i) => i.id)).toContain("review-queue");

    state = createInitialBoardState(TODAY);
    for (const cardId of ["card-3", "card-4"]) {
      const card = state.cards[cardId];
      state = boardReducer(state, {
        type: "EDIT_CARD",
        cardId,
        title: card.title,
        details: card.details,
        assignee: "Bilal Ahmed",
        priority: card.priority,
        dueDate: card.dueDate,
      });
    }
    const workload = computeFlowInsights(state, TODAY).find(
      (i) => i.actionType === "filter_assignee"
    );
    expect(workload).toMatchObject({
      id: "workload-Bilal Ahmed",
      assignee: "Bilal Ahmed",
    });
  });
});
