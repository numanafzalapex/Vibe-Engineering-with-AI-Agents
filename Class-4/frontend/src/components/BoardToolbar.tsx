"use client";

import { useId } from "react";
import { Search, X } from "lucide-react";
import { getInitials } from "@/lib/initials";

interface BoardToolbarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  assignees: string[];
  selectedAssignee: string;
  onSelectAssignee: (assignee: string) => void;
  visibleCount: number;
  totalCount: number;
  onClearFilters: () => void;
}

export function BoardToolbar({
  searchInputRef,
  searchQuery,
  onSearchChange,
  assignees,
  selectedAssignee,
  onSelectAssignee,
  visibleCount,
  totalCount,
  onClearFilters,
}: BoardToolbarProps) {
  const searchId = useId();
  const isFiltered = searchQuery.trim().length > 0 || selectedAssignee !== "";

  return (
    <search
      aria-label="Filter board tasks"
      className="kanban-surface mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-header)] p-3.5 shadow-xs lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-1 flex-wrap items-center gap-3">
        <div className="relative min-w-[230px] flex-1 sm:max-w-sm">
          <label htmlFor={searchId} className="sr-only">
            Search cards by title, details, or responsible person
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            ref={searchInputRef}
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            data-testid="board-search-input"
            placeholder="Search tasks, details, or people (/)"
            className="min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--tone-cobalt)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by responsible person"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => onSelectAssignee("")}
            aria-pressed={selectedAssignee === ""}
            data-testid="filter-assignee-all"
            className={`inline-flex min-h-[34px] items-center rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              selectedAssignee === ""
                ? "border-[var(--tone-cobalt)] bg-[var(--tone-cobalt)] text-[var(--on-accent)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            }`}
          >
            All
          </button>

          {assignees.map((person) => {
            const active = selectedAssignee === person;
            return (
              <button
                key={person}
                type="button"
                onClick={() => onSelectAssignee(active ? "" : person)}
                aria-pressed={active}
                data-testid={`filter-assignee-${person}`}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--tone-teal)] bg-[var(--tone-teal)] text-[var(--on-accent)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    active
                      ? "bg-[var(--bg-header)] text-[var(--text-primary)]"
                      : "bg-[var(--bg-pill)] text-[var(--text-primary)]"
                  }`}
                >
                  {getInitials(person)}
                </span>
                <span>{person}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2.5 text-xs lg:border-t-0 lg:pt-0">
        <span
          data-testid="filter-summary"
          className="font-medium text-[var(--text-secondary)] tabular-nums"
        >
          {isFiltered
            ? `Showing ${visibleCount} of ${totalCount} tasks`
            : `${totalCount} ${totalCount === 1 ? "task" : "tasks"} across 5 stages`}
        </span>

        {isFiltered && (
          <button
            type="button"
            onClick={onClearFilters}
            data-testid="clear-filters-btn"
            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1 font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
          >
            Clear
          </button>
        )}
      </div>
    </search>
  );
}
