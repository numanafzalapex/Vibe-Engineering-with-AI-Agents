/**
 * Core domain types for the Kanban Project.
 * Cards strictly carry title, details, and assignee (responsible person).
 */

export type ColumnTone = "slate" | "blue" | "amber" | "violet" | "green";

export type ThemeMode = "light" | "dark";

export type ThemePreference = ThemeMode | "system";

export type BoardDensity = "comfortable" | "compact";

export type BoardLayoutMode = "columns" | "swimlanes";

export interface KanbanCard {
  id: string;
  title: string;
  details: string;
  assignee: string;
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
