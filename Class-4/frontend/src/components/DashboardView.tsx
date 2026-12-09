"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Layers,
  TrendingUp,
  Users,
} from "lucide-react";
import { TONE_STYLES } from "@/config/theme.config";
import {
  computeBoardMetrics,
  computeFlowInsights,
  type FlowInsight,
} from "@/lib/analytics";
import { getAssigneeTone, getInitials } from "@/lib/initials";
import type { BoardState } from "@/types/kanban";

interface DashboardViewProps {
  state: BoardState;
  onOpenBoard: () => void;
  onFilterByAssignee: (assignee: string) => void;
}

const TONE_CSS_VARS = {
  cobalt: "var(--tone-cobalt)",
  teal: "var(--tone-teal)",
  coral: "var(--tone-coral)",
} as const;

const INSIGHT_STYLES: Record<
  FlowInsight["severity"],
  { label: string; Icon: typeof Info; className: string }
> = {
  warning: {
    label: "Warning",
    Icon: AlertTriangle,
    className: "bg-[var(--tone-coral-soft)] text-[var(--tone-coral-ink)]",
  },
  info: {
    label: "Notice",
    Icon: Info,
    className: "bg-[var(--tone-cobalt-soft)] text-[var(--tone-cobalt-ink)]",
  },
  healthy: {
    label: "Healthy",
    Icon: CheckCircle2,
    className: "bg-[var(--tone-teal-soft)] text-[var(--tone-teal-ink)]",
  },
};

export function DashboardView({
  state,
  onOpenBoard,
  onFilterByAssignee,
}: DashboardViewProps) {
  const metrics = computeBoardMetrics(state);
  const insights = computeFlowInsights(state);

  return (
    <div data-testid="dashboard-view" className="space-y-6">
      <section aria-label="Key delivery metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
              Total Tasks
            </h2>
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--tone-cobalt-soft)] text-[var(--tone-cobalt-ink)]"
            >
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p
            data-testid="metric-total-tasks"
            className="mt-3 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums"
          >
            {metrics.totalCards}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Tracked across 5 workflow columns
          </p>
        </article>

        <article className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
              Completion Rate
            </h2>
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--tone-teal-soft)] text-[var(--tone-teal-ink)]"
            >
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p
            data-testid="metric-completion-rate"
            className="mt-3 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums"
          >
            {metrics.completionRate}%
          </p>
          <div className="mt-2.5 flex items-center gap-3">
            <progress
              aria-label={`Completion rate: ${metrics.completionRate}%`}
              max={100}
              value={metrics.completionRate}
              style={
                { "--progress-fill": "var(--tone-teal)" } as React.CSSProperties
              }
              className="kanban-progress h-2 w-full"
            />
            <span className="shrink-0 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
              {metrics.doneCount}/{metrics.totalCards}
            </span>
          </div>
        </article>

        <article className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
              {metrics.inProgressTitle}
            </h2>
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--tone-coral-soft)] text-[var(--tone-coral-ink)]"
            >
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p
            data-testid="metric-active-stage"
            className="mt-3 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums"
          >
            {metrics.inProgressCount}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Active work currently in flight
          </p>
        </article>

        <article className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
              Contributors
            </h2>
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--tone-cobalt-soft)] text-[var(--tone-cobalt-ink)]"
            >
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p
            data-testid="metric-contributors"
            className="mt-3 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums"
          >
            {metrics.contributorCount}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Avg. {metrics.avgCardsPerContributor} tasks per person
          </p>
        </article>
      </section>

      <section
        aria-labelledby="flow-insights-heading"
        data-testid="flow-insights"
        className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xs"
      >
        <h2
          id="flow-insights-heading"
          className="text-base font-bold text-[var(--text-primary)]"
        >
          Flow Insights
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Bottlenecks and workload balance detected from the live board
        </p>

        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {insights.map((insight) => {
            const { label, Icon, className } = INSIGHT_STYLES[insight.severity];
            return (
              <li
                key={insight.id}
                data-testid={`insight-${insight.id}`}
                className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${className}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{label}:</span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {insight.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {insight.detail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (insight.assignee) {
                      onFilterByAssignee(insight.assignee);
                    } else {
                      onOpenBoard();
                    }
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 self-start rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--tone-cobalt)] transition-colors hover:border-[var(--tone-cobalt)] hover:bg-[var(--tone-cobalt-soft)]"
                >
                  <span>{insight.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="stage-distribution-heading"
          className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h2
                id="stage-distribution-heading"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                Workflow Stage Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Live task distribution across all five columns
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBoard}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--tone-cobalt)] transition-colors hover:bg-[var(--tone-cobalt-soft)]"
            >
              <span>Open board</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <ul className="mt-4 space-y-4">
            {metrics.stageBreakdown.map((stage) => {
              const toneStyle = TONE_STYLES[stage.tone];
              return (
                <li key={stage.id}>
                  <button
                    type="button"
                    onClick={onOpenBoard}
                    className="group w-full rounded-xl p-2 text-left transition-colors hover:bg-[var(--bg-canvas)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 rounded-full ${toneStyle.accentBarClass}`}
                        />
                        <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--tone-cobalt)]">
                          {stage.title}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                        {stage.count} ({stage.sharePercent}%)
                      </span>
                    </div>
                    <progress
                      aria-label={`${stage.title}: ${stage.count} tasks (${stage.sharePercent}%)`}
                      max={Math.max(metrics.totalCards, 1)}
                      value={stage.count}
                      style={
                        {
                          "--progress-fill": TONE_CSS_VARS[stage.tone],
                        } as React.CSSProperties
                      }
                      className="kanban-progress mt-2 h-2 w-full"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="team-workload-heading"
          className="kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xs lg:col-span-7"
        >
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <h2
              id="team-workload-heading"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              Team Workload
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Assigned tasks per person; select a contributor to inspect their cards on the board
            </p>
          </div>

          {metrics.workloadByAssignee.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Task counts and completion status by responsible person
                </caption>
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] uppercase">
                    <th scope="col" className="py-2.5 pr-4">
                      Contributor
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right">
                      Active
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right">
                      Done
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right">
                      Total
                    </th>
                    <th scope="col" className="py-2.5 pl-4 text-right">
                      Board
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {metrics.workloadByAssignee.map((entry) => {
                    const tone = getAssigneeTone(entry.assignee);
                    const avatarStyle = TONE_STYLES[tone].avatarClass;

                    return (
                      <tr
                        key={entry.assignee}
                        data-testid={`workload-row-${entry.assignee}`}
                      >
                        <th scope="row" className="py-3 pr-4 font-medium text-[var(--text-primary)]">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle}`}
                            >
                              {getInitials(entry.assignee)}
                            </span>
                            <span>{entry.assignee}</span>
                          </div>
                        </th>
                        <td className="px-3 py-3 text-right font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                          {entry.activeCount}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[var(--tone-teal)] tabular-nums">
                          {entry.doneCount}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs font-bold text-[var(--text-primary)] tabular-nums">
                          {entry.total}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button
                            type="button"
                            onClick={() => onFilterByAssignee(entry.assignee)}
                            data-testid={`dashboard-filter-${entry.assignee}`}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--tone-cobalt)] transition-colors hover:border-[var(--tone-cobalt)] hover:bg-[var(--tone-cobalt-soft)]"
                          >
                            <span>View tasks</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 text-sm text-[var(--text-muted)]">
              No tasks are currently on the board. Add a card or reset sample data to populate metrics.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
