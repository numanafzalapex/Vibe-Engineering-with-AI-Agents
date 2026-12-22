"use client";

import { useId } from "react";
import { Mic, Search, X } from "lucide-react";
import { DUE_STYLES, PRIORITY_STYLES } from "@/config/theme.config";
import { getInitials } from "@/lib/initials";
import type { BoardDensity, BoardLayoutMode, FocusFilter } from "@/types/kanban";

export type FocusCounts = Record<Exclude<FocusFilter, "">, number>;

const FOCUS_OPTIONS = [
  { value: "overdue", label: "Overdue", icon: DUE_STYLES.overdue.icon, iconClass: "text-[var(--danger)]" },
  { value: "soon", label: "Due soon", icon: DUE_STYLES.soon.icon, iconClass: "text-[var(--blue-ink)]" },
  { value: "high", label: "High priority", icon: PRIORITY_STYLES.high.icon, iconClass: "text-[var(--danger)]" },
] as const;

const CHIP_BASE =
  "inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors pointer-coarse:min-h-10";
const CHIP_IDLE =
  "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]";
const CHIP_ACTIVE = "border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)]";

interface BoardToolbarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  assignees: string[];
  selectedAssignee: string;
  onSelectAssignee: (assignee: string) => void;
  focus: FocusFilter;
  focusCounts: FocusCounts;
  onFocusChange: (focus: FocusFilter) => void;
  visibleCount: number;
  totalCount: number;
  onClearFilters: () => void;
  layoutMode: BoardLayoutMode;
  onLayoutChange: (mode: BoardLayoutMode) => void;
  density: BoardDensity;
  onDensityChange: (density: BoardDensity) => void;
  standupActive: boolean;
  onToggleStandup: () => void;
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            data-testid={`${label.toLowerCase()}-${option.value}`}
            className={`min-h-[30px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              active
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function BoardToolbar({
  searchInputRef,
  searchQuery,
  onSearchChange,
  assignees,
  selectedAssignee,
  onSelectAssignee,
  focus,
  focusCounts,
  onFocusChange,
  visibleCount,
  totalCount,
  onClearFilters,
  layoutMode,
  onLayoutChange,
  density,
  onDensityChange,
  standupActive,
  onToggleStandup,
}: BoardToolbarProps) {
  const searchId = useId();
  const isFiltered =
    searchQuery.trim().length > 0 || selectedAssignee !== "" || focus !== "";

  return (
    <search
      aria-label="Filter board tasks"
      className="kanban-surface mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-header)] p-3.5"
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
            className="min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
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
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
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
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Focus on deadlines and priority"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FOCUS_OPTIONS.map((option) => {
              const active = focus === option.value;
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onFocusChange(active ? "" : option.value)}
                  aria-pressed={active}
                  data-testid={`focus-${option.value}`}
                  className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_IDLE}`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${active ? "" : option.iconClass}`}
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                  <span className="tabular-nums opacity-80">{focusCounts[option.value]}</span>
                </button>
              );
            })}
          </div>
          <span aria-hidden="true" className="hidden h-5 w-px bg-[var(--border-strong)] sm:block" />
          <Segmented
            label="Layout"
            value={layoutMode}
            options={[
              { value: "columns", label: "Columns" },
              { value: "swimlanes", label: "Swimlanes" },
            ]}
            onChange={onLayoutChange}
          />
          <Segmented
            label="Density"
            value={density}
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
            onChange={onDensityChange}
          />
          <button
            type="button"
            onClick={onToggleStandup}
            aria-pressed={standupActive}
            data-testid="standup-toggle"
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
              standupActive
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Standup</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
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
      </div>
    </search>
  );
}
