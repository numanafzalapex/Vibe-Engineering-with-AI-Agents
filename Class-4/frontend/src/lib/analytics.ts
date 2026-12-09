import { BOARD_CONFIG } from "@/config/board.config";
import { getDueInfo, type DueInfo } from "@/lib/dates";
import type {
  BoardState,
  ColumnTone,
  FocusFilter,
  KanbanCard,
  KanbanColumn,
} from "@/types/kanban";

export interface StageMetric {
  id: string;
  title: string;
  tone: ColumnTone;
  count: number;
  sharePercent: number;
}

export interface AssigneeWorkload {
  assignee: string;
  total: number;
  doneCount: number;
  activeCount: number;
  sharePercent: number;
  /** Card count per stage, in column order. */
  stageMix: Array<{ id: string; title: string; tone: ColumnTone; count: number }>;
}

export interface BoardMetrics {
  totalCards: number;
  doneCount: number;
  completionRate: number;
  inProgressTitle: string;
  inProgressCount: number;
  contributorCount: number;
  avgCardsPerContributor: number;
  stageBreakdown: StageMetric[];
  workloadByAssignee: AssigneeWorkload[];
}

export interface SwimlaneRow {
  assignee: string;
  total: number;
  stages: Array<{
    column: KanbanColumn;
    cards: KanbanCard[];
  }>;
}

export interface FlowInsight {
  id: string;
  severity: "warning" | "info" | "healthy";
  title: string;
  detail: string;
  actionLabel: string;
  actionType: "open_board" | "filter_assignee" | "filter_focus";
  assignee?: string;
  focus?: FocusFilter;
}

export interface CardFilter {
  query: string;
  assignee: string;
  focus: FocusFilter;
  today: string;
}

export interface CardEntry {
  card: KanbanCard;
  column: KanbanColumn;
  isDone: boolean;
}

export interface DeadlineEntry extends CardEntry {
  due: DueInfo;
}

export interface DeadlineMetrics {
  overdue: number;
  dueToday: number;
  /** Open cards due within the next few days, excluding today. */
  dueSoon: number;
  noDate: number;
  highPriority: number;
  /** Open cards with a due date, soonest first (overdue at the top). */
  upcoming: DeadlineEntry[];
}

const UPCOMING_LIMIT = 6;

/** Every card in column order with its column; the last column counts as done. */
export function listCards(state: BoardState): CardEntry[] {
  const doneId = state.columns.at(-1)?.id;
  return state.columns.flatMap((column) =>
    column.cardIds
      .map((id) => state.cards[id])
      .filter(Boolean)
      .map((card) => ({ card, column, isDone: column.id === doneId }))
  );
}

/** Check whether a card matches the search query, person, and focus filters. */
export function matchesCardFilter(
  card: KanbanCard,
  filter: CardFilter,
  isDone: boolean
): boolean {
  if (filter.assignee && card.assignee !== filter.assignee) {
    return false;
  }

  if (filter.focus === "high" && card.priority !== "high") return false;
  if (filter.focus === "overdue" || filter.focus === "soon") {
    const status = getDueInfo(card.dueDate, filter.today, isDone)?.status;
    const wanted = filter.focus === "overdue" ? ["overdue"] : ["today", "soon"];
    if (!status || !wanted.includes(status)) return false;
  }

  const normalizedQuery = filter.query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  return (
    card.title.toLowerCase().includes(normalizedQuery) ||
    card.details.toLowerCase().includes(normalizedQuery) ||
    card.assignee.toLowerCase().includes(normalizedQuery)
  );
}

/** Extract sorted unique assignees present on the board. */
export function getActiveAssignees(state: BoardState): string[] {
  const unique = new Set<string>();
  for (const card of Object.values(state.cards)) {
    if (card.assignee.trim()) {
      unique.add(card.assignee.trim());
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

/** Group visible cards into horizontal swimlanes per responsible person across the five columns. */
export function groupCardsByAssignee(
  state: BoardState,
  filter: CardFilter
): SwimlaneRow[] {
  const doneId = state.columns.at(-1)?.id;
  const activeAssignees = getActiveAssignees(state).filter(
    (person) => !filter.assignee || person === filter.assignee
  );

  const rows: SwimlaneRow[] = [];

  for (const person of activeAssignees) {
    let total = 0;
    const stages = state.columns.map((column) => {
      const cards = column.cardIds
        .map((id) => state.cards[id])
        .filter(
          (card): card is KanbanCard =>
            Boolean(card) &&
            card.assignee === person &&
            matchesCardFilter(card, filter, column.id === doneId)
        );
      total += cards.length;
      return { column, cards };
    });

    if (total > 0) {
      rows.push({ assignee: person, total, stages });
    }
  }

  return rows;
}

/** Derive live dashboard metrics directly from current BoardState. */
export function computeBoardMetrics(state: BoardState): BoardMetrics {
  const totalCards = Object.keys(state.cards).length;
  const doneColumn = state.columns[state.columns.length - 1];
  const inProgressColumn = state.columns[2] ?? state.columns[0];

  const doneCount = doneColumn
    ? doneColumn.cardIds.filter((id) => Boolean(state.cards[id])).length
    : 0;
  const completionRate =
    totalCards > 0 ? Math.round((doneCount / totalCards) * 100) : 0;

  const stageBreakdown: StageMetric[] = state.columns.map((col) => {
    const count = col.cardIds.filter((id) => Boolean(state.cards[id])).length;
    const sharePercent =
      totalCards > 0 ? Math.round((count / totalCards) * 100) : 0;
    return {
      id: col.id,
      title: col.title,
      tone: col.tone,
      count,
      sharePercent,
    };
  });

  const doneId = doneColumn?.id;
  const assigneesInOrder = new Set<string>();
  for (const col of state.columns) {
    for (const cardId of col.cardIds) {
      const card = state.cards[cardId];
      if (card) assigneesInOrder.add(card.assignee);
    }
  }

  const workloadByAssignee: AssigneeWorkload[] = Array.from(assigneesInOrder)
    .map((assignee) => {
      const stageMix = state.columns.map((col) => ({
        id: col.id,
        title: col.title,
        tone: col.tone,
        count: col.cardIds.filter((id) => state.cards[id]?.assignee === assignee).length,
      }));
      const total = stageMix.reduce((sum, stage) => sum + stage.count, 0);
      const doneCount = stageMix.find((stage) => stage.id === doneId)?.count ?? 0;
      return {
        assignee,
        total,
        doneCount,
        activeCount: total - doneCount,
        sharePercent: totalCards > 0 ? Math.round((total / totalCards) * 100) : 0,
        stageMix,
      };
    })
    .sort((a, b) => b.total - a.total || a.assignee.localeCompare(b.assignee));

  const contributorCount = workloadByAssignee.length;
  const avgCardsPerContributor =
    contributorCount > 0
      ? Math.round((totalCards / contributorCount) * 10) / 10
      : 0;

  return {
    totalCards,
    doneCount,
    completionRate,
    inProgressTitle: inProgressColumn ? inProgressColumn.title : "In Progress",
    inProgressCount: inProgressColumn ? inProgressColumn.cardIds.length : 0,
    contributorCount,
    avgCardsPerContributor,
    stageBreakdown,
    workloadByAssignee,
  };
}

/** Due date health of open work, plus the next deadlines. */
export function computeDeadlineMetrics(state: BoardState, today: string): DeadlineMetrics {
  const metrics: DeadlineMetrics = {
    overdue: 0,
    dueToday: 0,
    dueSoon: 0,
    noDate: 0,
    highPriority: 0,
    upcoming: [],
  };

  for (const entry of listCards(state)) {
    if (entry.card.priority === "high") metrics.highPriority += 1;
    if (entry.isDone) continue;
    const due = getDueInfo(entry.card.dueDate, today, false);
    if (!due) {
      metrics.noDate += 1;
      continue;
    }
    if (due.status === "overdue") metrics.overdue += 1;
    if (due.status === "today") metrics.dueToday += 1;
    if (due.status === "soon") metrics.dueSoon += 1;
    metrics.upcoming.push({ ...entry, due });
  }

  metrics.upcoming = metrics.upcoming
    .sort((a, b) => a.due.days - b.due.days)
    .slice(0, UPCOMING_LIMIT);
  return metrics;
}

/** Generate actionable deadline, bottleneck, and workload insights for the Dashboard. */
export function computeFlowInsights(state: BoardState, today: string): FlowInsight[] {
  const metrics = computeBoardMetrics(state);
  if (metrics.totalCards === 0) {
    return [
      {
        id: "empty-board",
        severity: "info",
        title: "Board has no active tasks",
        detail: "Add a card or reset sample data to start tracking flow health.",
        actionLabel: "Open board",
        actionType: "open_board",
      },
    ];
  }

  const insights: FlowInsight[] = [];
  const deadlines = computeDeadlineMetrics(state, today);
  const oldestOverdue = deadlines.upcoming[0];

  if (deadlines.overdue > 0 && oldestOverdue) {
    insights.push({
      id: "overdue",
      severity: "warning",
      title: `${deadlines.overdue} ${deadlines.overdue === 1 ? "task is" : "tasks are"} overdue`,
      detail: `Oldest: ${oldestOverdue.card.title} (${oldestOverdue.due.label}, ${oldestOverdue.card.assignee}). Replan or unblock before pulling new work.`,
      actionLabel: "Show overdue",
      actionType: "filter_focus",
      focus: "overdue",
    });
  }

  const inProgressCol = state.columns[2];
  const reviewCol = state.columns[3];
  const doneCol = state.columns[4];

  if (
    inProgressCol &&
    inProgressCol.cardIds.length >= BOARD_CONFIG.wipWarningThreshold
  ) {
    insights.push({
      id: "wip-overload",
      severity: "warning",
      title: `High WIP in ${inProgressCol.title}`,
      detail: `${inProgressCol.cardIds.length} tasks are active concurrently (soft threshold: ${BOARD_CONFIG.wipWarningThreshold}). Finish in-flight work before pulling new items.`,
      actionLabel: "Inspect board",
      actionType: "open_board",
    });
  }

  if (
    reviewCol &&
    doneCol &&
    reviewCol.cardIds.length >= 2 &&
    reviewCol.cardIds.length > doneCol.cardIds.length
  ) {
    insights.push({
      id: "review-queue",
      severity: "warning",
      title: `${reviewCol.title} queue is growing`,
      detail: `${reviewCol.cardIds.length} tasks await sign-off while ${doneCol.cardIds.length} are completed in ${doneCol.title}.`,
      actionLabel: "Review stage",
      actionType: "open_board",
    });
  }

  const topContributor = metrics.workloadByAssignee[0];
  if (
    topContributor &&
    metrics.totalCards >= 4 &&
    topContributor.sharePercent >= 40 &&
    topContributor.total - metrics.avgCardsPerContributor >= 1.5
  ) {
    insights.push({
      id: `workload-${topContributor.assignee}`,
      severity: "info",
      title: `${topContributor.assignee} carries ${topContributor.sharePercent}% of tasks`,
      detail: `${topContributor.total} of ${metrics.totalCards} cards are assigned here (team average: ${metrics.avgCardsPerContributor}). Consider rebalancing active items.`,
      actionLabel: "Filter tasks",
      actionType: "filter_assignee",
      assignee: topContributor.assignee,
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "healthy-flow",
      severity: "healthy",
      title: "Workflow balance looks healthy",
      detail: `${metrics.completionRate}% completed with ${metrics.inProgressCount} active task${metrics.inProgressCount === 1 ? "" : "s"} in ${metrics.inProgressTitle}.`,
      actionLabel: "Open board",
      actionType: "open_board",
    });
  }

  return insights;
}
