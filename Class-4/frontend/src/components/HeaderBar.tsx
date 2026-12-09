"use client";

import { useRef, useState } from "react";
import {
  BarChart3,
  Columns3,
  Keyboard,
  LayoutGrid,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Undo2,
} from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import { THEME_OPTIONS } from "@/config/theme.config";
import type { ThemePreference } from "@/types/kanban";

const THEME_ICONS = { light: Sun, dark: Moon, system: Monitor } as const;

const GHOST_BUTTON =
  "inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50";

export type WorkspaceView = "board" | "dashboard";

interface HeaderBarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  totalCards: number;
  completionRate: number;
  onQuickAdd: () => void;
  onResetBoard: () => void;
  onOpenShortcuts: () => void;
  canUndo: boolean;
  onUndo: () => void;
  themePreference: ThemePreference;
  onSelectTheme: (preference: ThemePreference) => void;
  userEmail?: string;
  onSignOut?: () => void;
}

export function HeaderBar({
  activeView,
  onSelectView,
  totalCards,
  completionRate,
  onQuickAdd,
  onResetBoard,
  onOpenShortcuts,
  canUndo,
  onUndo,
  themePreference,
  onSelectTheme,
  userEmail,
  onSignOut,
}: HeaderBarProps) {
  const boardTabRef = useRef<HTMLButtonElement>(null);
  const dashboardTabRef = useRef<HTMLButtonElement>(null);
  const [accountOpen, setAccountOpen] = useState(false);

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
    <header className="kanban-surface z-20 lg:sticky lg:top-0 border-b border-[var(--border-subtle)] bg-[var(--bg-header)]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2 px-3 pt-3 sm:px-6 lg:flex-nowrap lg:px-8">
        <div className="min-w-0 flex-1 lg:max-w-[360px]">
          <div className="flex items-center gap-3.5 pb-2">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)] shadow-sm"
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
        </div>

        <nav
          aria-label="Workspace navigation"
          className="order-4 -mx-3 flex w-[calc(100%+1.5rem)] min-w-0 items-center justify-start overflow-x-auto border-t border-[var(--border-subtle)] px-3 pt-1 sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-6 lg:order-2 lg:mx-0 lg:w-auto lg:flex-1 lg:justify-center lg:overflow-visible lg:border-t-0 lg:px-0 lg:pt-0"
        >
          <div
            role="tablist"
            aria-label="Workspace views"
            className="flex shrink-0 items-center gap-1"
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
                  ? "text-[var(--accent)]"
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
                  ? "text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Dashboard</span>
            </button>
          </div>
        </nav>

        <div className="order-3 flex w-full shrink-0 items-center justify-end gap-1.5 border-t border-[var(--border-subtle)] pt-2 sm:gap-2.5 lg:order-3 lg:w-auto lg:border-t-0 lg:pb-2 lg:pt-0">
          <div
            className="hidden items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] sm:inline-flex"
            aria-label={`${totalCards} active tasks, ${completionRate}% complete`}
          >
            <span className="h-2 w-2 rounded-full bg-[var(--green)]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {totalCards}
            </span>
            <span>{totalCards === 1 ? "task" : "tasks"}</span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">|</span>
            <span className="font-mono font-semibold text-[var(--green-ink)] tabular-nums">
              {completionRate}%
            </span>
          </div>

          <button
            type="button"
            onClick={onQuickAdd}
            data-testid="quick-add-btn"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--on-accent)] shadow-[0_6px_18px_var(--accent-soft)] transition-opacity hover:opacity-90 sm:px-4"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">New task</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            data-testid="undo-btn"
            aria-label="Undo last change"
            aria-keyshortcuts="Control+Z Meta+Z"
            title="Undo (Ctrl+Z)"
            className={`${GHOST_BUTTON} w-10`}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onResetBoard}
            data-testid="reset-board-btn"
            aria-label="Reset board to sample data"
            className={`${GHOST_BUTTON} hidden px-3.5 sm:inline-flex`}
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
            className={`${GHOST_BUTTON} hidden w-10 sm:inline-flex`}
          >
            <Keyboard className="h-4 w-4" aria-hidden="true" />
          </button>

        </div>

        {userEmail && onSignOut && (
          <div className="order-2 relative ml-1 shrink-0 pb-2 lg:order-3 lg:ml-0">
            <button type="button" aria-label="Open account menu" aria-expanded={accountOpen} onClick={() => setAccountOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent-ink)] shadow-sm transition hover:border-[var(--border-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
              {userEmail[0]?.toUpperCase() ?? "U"}
            </button>
            {accountOpen && (
              <div className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-dialog)] p-3 shadow-xl backdrop-blur-xl">
                <p className="truncate px-2 py-1 text-sm font-semibold text-[var(--text-primary)]">{userEmail}</p>
                <div className="my-2 border-t border-[var(--border-subtle)]" />
                <div className="flex items-center justify-between gap-3 px-2 py-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">Appearance</span>
                  <div role="group" aria-label="Color theme" className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5">
                    {THEME_OPTIONS.map(({ value, label }) => {
                      const Icon = THEME_ICONS[value];
                      const active = themePreference === value;
                      return <button key={value} type="button" onClick={() => onSelectTheme(value)} aria-pressed={active} aria-label={label} title={label} data-testid={`theme-${value}`} className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${active ? "bg-[var(--ink)] text-[var(--on-ink)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}><Icon className="h-4 w-4" aria-hidden="true" /></button>;
                    })}
                  </div>
                </div>
                <div className="my-2 border-t border-[var(--border-subtle)]" />
                <button type="button" onClick={onSignOut} className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Sign out</button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
