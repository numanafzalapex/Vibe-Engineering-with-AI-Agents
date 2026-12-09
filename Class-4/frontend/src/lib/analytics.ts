import type { BoardState, ColumnTone, KanbanCard } from "@/types/kanban";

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

/** Check whether a card matches the active search query and assignee filter. */
export function matchesCardFilter(
  card: KanbanCard,
  searchQuery: string,
  assigneeFilter: string
): boolean {
  if (assigneeFilter && card.assignee !== assigneeFilter) {
    return false;
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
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

/** Derive live dashboard metrics directly from current BoardState. */
export function computeBoardMetrics(state: BoardState): BoardMetrics {
  const totalCards = Object.keys(state.cards).length;
  const doneColumn = state.columns[state.columns.length - 1];
  const inProgressColumn = state.columns[2] ?? state.columns[0];

  const doneIds = new Set(doneColumn ? doneColumn.cardIds : []);
  const doneCount = doneIds.size;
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

  const workloadMap = new Map<string, { total: number; doneCount: number }>();
  for (const col of state.columns) {
    const isDoneCol = doneColumn && col.id === doneColumn.id;
    for (const cardId of col.cardIds) {
      const card = state.cards[cardId];
      if (!card) continue;
      const entry = workloadMap.get(card.assignee) ?? { total: 0, doneCount: 0 };
      entry.total += 1;
      if (isDoneCol) entry.doneCount += 1;
      workloadMap.set(card.assignee, entry);
    }
  }

  const workloadByAssignee: AssigneeWorkload[] = Array.from(
    workloadMap.entries()
  )
    .map(([assignee, counts]) => ({
      assignee,
      total: counts.total,
      doneCount: counts.doneCount,
      activeCount: counts.total - counts.doneCount,
      sharePercent:
        totalCards > 0 ? Math.round((counts.total / totalCards) * 100) : 0,
    }))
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
