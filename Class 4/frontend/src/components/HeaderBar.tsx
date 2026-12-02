"use client";

import { Columns3, Moon, Sun } from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import { THEME_CONFIG } from "@/config/theme.config";
import type { ThemeMode } from "@/types/kanban";

interface HeaderBarProps {
  totalCards: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function HeaderBar({
  totalCards,
  theme,
  onToggleTheme,
}: HeaderBarProps) {
  const nextTheme: ThemeMode = theme === "light" ? "dark" : "light";

  return (
    <header className="kanban-surface sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-header)]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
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

        <div className="flex items-center gap-3">
          <div
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
            aria-label={`${totalCards} active tasks across ${BOARD_CONFIG.fixedColumnCount} columns`}
          >
            <span className="h-2 w-2 rounded-full bg-[var(--tone-teal)]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {totalCards}
            </span>
            <span>{totalCards === 1 ? "task" : "tasks"}</span>
          </div>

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
