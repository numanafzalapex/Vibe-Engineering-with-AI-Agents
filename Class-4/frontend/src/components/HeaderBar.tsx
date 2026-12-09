"use client";

import { useRef } from "react";
import {
  BarChart3,
  Columns3,
  Keyboard,
  LayoutGrid,
  Moon,
  Plus,
  RotateCcw,
  Sun,
} from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import { THEME_CONFIG } from "@/config/theme.config";
import type { ThemeMode } from "@/types/kanban";

export type WorkspaceView = "board" | "dashboard";

interface HeaderBarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  totalCards: number;
  completionRate: number;
  onQuickAdd: () => void;
  onResetBoard: () => void;
  onOpenShortcuts: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function HeaderBar({
  activeView,
  onSelectView,
  totalCards,
  completionRate,
  onQuickAdd,
  onResetBoard,
  onOpenShortcuts,
  theme,
  onToggleTheme,
}: HeaderBarProps) {
  const boardTabRef = useRef<HTMLButtonElement>(null);
  const dashboardTabRef = useRef<HTMLButtonElement>(null);
  const nextTheme: ThemeMode = theme === "light" ? "dark" : "light";

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (
      event.key === "ArrowRight" ||
      event.key === "ArrowLeft" ||
      event.key === "Home" ||
      event.key === "End"
    ) {
      event.preventDefault();
      let nextView: WorkspaceView = activeView;
      if (event.key === "Home") {
        nextView = "board";
      } else if (event.key === "End") {
        nextView = "dashboard";
      } else {
        nextView = activeView === "board" ? "dashboard" : "board";
      }
      onSelectView(nextView);
      if (nextView === "board") {
        boardTabRef.current?.focus();
      } else {
        dashboardTabRef.current?.focus();
      }
    }
  }

  return (
    <header className="kanban-surface sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-header)]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5 pb-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tone-cobalt)] text-[var(--on-accent)] shadow-sm"
          >
            <Columns3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
              {BOARD_CONFIG.boardTitle}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              {BOARD_CONFIG.boardSubtitle}
            </p>
          </div>
        </div>

        <nav
          aria-label="Workspace navigation"
          className="order-3 flex w-full items-center justify-between border-t border-[var(--border-subtle)] pt-1 lg:order-2 lg:w-auto lg:border-t-0 lg:pt-0"
        >
          <div
            role="tablist"
            aria-label="Workspace views"
            className="flex items-center gap-1"
          >
            <button
              ref={boardTabRef}
              id="tab-board"
              type="button"
              role="tab"
              aria-selected={activeView === "board"}
              tabIndex={activeView === "board" ? 0 : -1}
              onClick={() => onSelectView("board")}
              onKeyDown={handleTabKeyDown}
              data-testid="tab-board"
              className={`inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeView === "board"
                  ? "text-[var(--tone-cobalt)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Board</span>
            </button>

            <button
              ref={dashboardTabRef}
              id="tab-dashboard"
              type="button"
              role="tab"
              aria-selected={activeView === "dashboard"}
              tabIndex={activeView === "dashboard" ? 0 : -1}
              onClick={() => onSelectView("dashboard")}
              onKeyDown={handleTabKeyDown}
              data-testid="tab-dashboard"
              className={`inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeView === "dashboard"
                  ? "text-[var(--tone-cobalt)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Dashboard</span>
            </button>
          </div>
        </nav>

        <div className="order-2 flex flex-wrap items-center gap-2.5 pb-3 lg:order-3">
          <div
            className="hidden items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] sm:inline-flex"
            aria-label={`${totalCards} active tasks, ${completionRate}% complete`}
          >
            <span className="h-2 w-2 rounded-full bg-[var(--tone-teal)]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {totalCards}
            </span>
            <span>{totalCards === 1 ? "task" : "tasks"}</span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">|</span>
            <span className="font-mono font-semibold text-[var(--tone-teal)] tabular-nums">
              {completionRate}%
            </span>
          </div>

          <button
            type="button"
            onClick={onQuickAdd}
            data-testid="quick-add-btn"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--tone-cobalt)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)] shadow-sm transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New task</span>
          </button>

          <button
            type="button"
            onClick={onResetBoard}
            data-testid="reset-board-btn"
            aria-label="Reset board to sample data"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            data-testid="shortcuts-btn"
            aria-label="Keyboard shortcuts"
            aria-keyshortcuts="?"
            title="Keyboard shortcuts (?)"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
          >
            <Keyboard className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="theme-toggle"
            aria-label={`Switch to ${THEME_CONFIG.labels[nextTheme]}`}
            aria-pressed={theme === "dark"}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--tone-coral)]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--tone-cobalt)]" aria-hidden="true" />
            )}
            <span>{THEME_CONFIG.labels[theme]}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
