import { addDays, toISODate } from "@/lib/dates";
import type { BoardState } from "@/types/kanban";

/**
 * Configuration-driven board definition.
 * Five fixed columns, each with a standard stage color, and initial dummy data.
 * Dummy due dates are relative to today so overdue and upcoming work always shows.
 */
export const BOARD_CONFIG = {
  boardTitle: "Sprint Delivery Board",
  boardSubtitle: "Five-stage workflow for engineering and design delivery",
  fixedColumnCount: 5,
  wipWarningThreshold: 3,
  standupSecondsPerPerson: 120,
  suggestedAssignees: [
    "Amina Tariq",
    "Bilal Ahmed",
    "Clara Chen",
    "David Kim",
    "Elena Vance",
  ],
} as const;

export function createInitialBoardState(today: string = toISODate(new Date())): BoardState {
  const due = (days: number) => addDays(today, days);
  return {
    columns: [
      {
        id: "col-backlog",
        title: "Backlog",
        tone: "slate",
        cardIds: ["card-1", "card-2"],
      },
      {
        id: "col-todo",
        title: "Ready",
        tone: "blue",
        cardIds: ["card-3", "card-4"],
      },
      {
        id: "col-progress",
        title: "In Progress",
        tone: "amber",
        cardIds: ["card-5", "card-6"],
      },
      {
        id: "col-review",
        title: "In Review",
        tone: "violet",
        cardIds: ["card-7"],
      },
      {
        id: "col-done",
        title: "Done",
        tone: "green",
        cardIds: ["card-8"],
      },
    ],
    cards: {
      "card-1": {
        id: "card-1",
        title: "Define telemetry schema",
        details: "Document standard event payloads and latency thresholds for checkout endpoints.",
        assignee: "Bilal Ahmed",
        priority: "low",
        dueDate: due(12),
      },
      "card-2": {
        id: "card-2",
        title: "Audit keyboard focus rings",
        details: "Verify 3:1 non-text contrast across navigation bars, buttons, and modal inputs.",
        assignee: "Elena Vance",
        priority: "medium",
        dueDate: "",
      },
      "card-3": {
        id: "card-3",
        title: "Build billing summary view",
        details: "Render monthly invoice totals with responsive grid cards for tablet and desktop.",
        assignee: "Clara Chen",
        priority: "high",
        dueDate: due(2),
      },
      "card-4": {
        id: "card-4",
        title: "Draft onboarding checklist",
        details: "Prepare concise setup steps and environment variable examples for new engineers.",
        assignee: "David Kim",
        priority: "medium",
        dueDate: due(6),
      },
      "card-5": {
        id: "card-5",
        title: "Optimize image pipeline",
        details: "Configure responsive srcset breakpoints to reduce largest contentful paint.",
        assignee: "Amina Tariq",
        priority: "high",
        dueDate: due(-2),
      },
      "card-6": {
        id: "card-6",
        title: "Implement role permissions",
        details: "Map workspace editor and viewer policies cleanly inside middleware guards.",
        assignee: "Bilal Ahmed",
        priority: "medium",
        dueDate: due(0),
      },
      "card-7": {
        id: "card-7",
        title: "Refactor notification drawer",
        details: "Replace custom focus trap with native modal dialog semantics and light dismiss.",
        assignee: "Clara Chen",
        priority: "high",
        dueDate: due(-1),
      },
      "card-8": {
        id: "card-8",
        title: "Ship design token palette",
        details: "Publish light and dark surface contrast tokens aligned with Material elevation.",
        assignee: "Amina Tariq",
        priority: "low",
        dueDate: due(-3),
      },
    },
  };
}
