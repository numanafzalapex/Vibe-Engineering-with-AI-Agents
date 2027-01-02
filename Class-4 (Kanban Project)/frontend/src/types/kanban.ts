/**
 * Core domain types for the Kanban Project.
 * Cards carry title, details, responsible person, priority, and an optional due date.
 */

export type ColumnTone = "slate" | "blue" | "amber" | "violet" | "green";

export type ThemeMode = "light" | "dark";

export type ThemePreference = ThemeMode | "system";

export type BoardDensity = "comfortable" | "compact";

export type BoardLayoutMode = "columns" | "swimlanes";

export type Priority = "high" | "medium" | "low";

/** Quick focus filter on the board toolbar. Empty string means no focus filter. */
export type FocusFilter = "" | "overdue" | "soon" | "high";

export interface KanbanCard {
  id: string;
  title: string;
  details: string;
  assignee: string;
  priority: Priority;
  /** Local calendar date as YYYY-MM-DD, or an empty string when there is no due date. */
  dueDate: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  tone: ColumnTone;
  cardIds: string[];
}

export interface BoardState {
  columns: KanbanColumn[];
  cards: Record<string, KanbanCard>;
}
