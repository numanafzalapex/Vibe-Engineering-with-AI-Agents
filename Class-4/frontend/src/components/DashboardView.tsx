"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Layers,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  DUE_STYLES,
  PERSON_AVATAR_CLASS,
  PRIORITY_STYLES,
  TONE_ICONS,
  TONE_STYLES,
} from "@/config/theme.config";
import {
  computeBoardMetrics,
  computeDeadlineMetrics,
  computeFlowInsights,
  type FlowInsight,
} from "@/lib/analytics";
import { DUE_SOON_DAYS } from "@/lib/dates";
import { getInitials } from "@/lib/initials";
import type { BoardState, ColumnTone, FocusFilter } from "@/types/kanban";

interface DashboardViewProps {
  state: BoardState;
  today: string;
  onOpenBoard: () => void;
  onFilterByAssignee: (assignee: string) => void;
  onFilterByFocus: (focus: FocusFilter) => void;
}

const PANEL =
  "kanban-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]";

/** Standard status colors: amber warns, blue informs, green confirms. */
const INSIGHT_STYLES: Record<
  FlowInsight["severity"],
  { label: string; Icon: LucideIcon; tone: ColumnTone }
> = {
  warning: { label: "Warning", Icon: AlertTriangle, tone: "amber" },
  info: { label: "Notice", Icon: Info, tone: "blue" },
  healthy: { label: "Healthy", Icon: CheckCircle2, tone: "green" },
};

export function DashboardView({
  state,
  today,
  onOpenBoard,
  onFilterByAssignee,
  onFilterByFocus,
}: DashboardViewProps) {
  const metrics = computeBoardMetrics(state);
  const insights = computeFlowInsights(state, today);
  const deadlines = computeDeadlineMetrics(state, today);

  const deadlineTiles = [
    { label: "Overdue", value: deadlines.overdue, testId: "deadline-overdue", style: DUE_STYLES.overdue },
    { label: "Due today", value: deadlines.dueToday, testId: "deadline-today", style: DUE_STYLES.today },
    { label: `Next ${DUE_SOON_DAYS} days`, value: deadlines.dueSoon, testId: "deadline-soon", style: DUE_STYLES.soon },
    { label: "No due date", value: deadlines.noDate, testId: "deadline-none", style: DUE_STYLES.later },
  ];

  const kpis: Array<{
    label: string;
    value: string;
    testId: string;
    tone: ColumnTone;
    Icon: LucideIcon;
    footer: React.ReactNode;
  }> = [
    {
      label: "Total Tasks",
      value: String(metrics.totalCards),
      testId: "metric-total-tasks",
      tone: "blue",
      Icon: Layers,
      footer: "Tracked across 5 workflow columns",
    },
    {
      label: "Completion Rate",
      value: `${metrics.completionRate}%`,
      testId: "metric-completion-rate",
      tone: "green",
      Icon: CheckCircle2,
      footer: (
        <span className="flex items-center gap-3">
          <progress
            aria-label={`Completion rate: ${metrics.completionRate}%`}
            max={100}
            value={metrics.completionRate}
            style={{ "--progress-fill": "var(--green)" } as React.CSSProperties}
            className="kanban-progress h-2 w-full"
          />
          <span className="shrink-0 font-mono tabular-nums">
            {metrics.doneCount}/{metrics.totalCards}
          </span>
        </span>
      ),
    },
    {
      label: metrics.inProgressTitle,
      value: String(metrics.inProgressCount),
      testId: "metric-active-stage",
      tone: "amber",
      Icon: TrendingUp,
      footer: "Active work currently in flight",
    },
    {
      label: "Contributors",
      value: String(metrics.contributorCount),
      testId: "metric-contributors",
      tone: "violet",
      Icon: Users,
      footer: `Avg. ${metrics.avgCardsPerContributor} tasks per person`,
    },
  ];

  return (
    <div data-testid="dashboard-view" className="space-y-6">
      <section
        aria-label="Key delivery metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpis.map(({ label, value, testId, tone, Icon, footer }) => {
          const style = TONE_STYLES[tone];
          return (
            <article key={testId} className={`${PANEL} relative overflow-hidden p-5`}>
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${style.barClass}`}
              />
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
                  {label}
                </h2>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${style.softClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p
                data-testid={testId}
                className="mt-3 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums"
              >
                {value}
              </p>
              <div className="mt-2 text-xs text-[var(--text-secondary)]">{footer}</div>
            </article>
          );
        })}
      </section>

      <section
        aria-labelledby="flow-insights-heading"
        data-testid="flow-insights"
        className={`${PANEL} p-6`}
      >
        <h2
          id="flow-insights-heading"
          className="text-base font-bold text-[var(--text-primary)]"
        >
          Flow Insights
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Deadlines, bottlenecks, and workload balance detected from the live board
        </p>

        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {insights.map((insight) => {
            const { label, Icon, tone } = INSIGHT_STYLES[insight.severity];
            const style = TONE_STYLES[tone];
            return (
              <li
                key={insight.id}
                data-testid={`insight-${insight.id}`}
                className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 pl-5"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1 ${style.barClass}`}
                />
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.softClass}`}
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
                    if (insight.focus) {
                      onFilterByFocus(insight.focus);
                    } else if (insight.assignee) {
                      onFilterByAssignee(insight.assignee);
                    } else {
                      onOpenBoard();
                    }
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 self-start rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                >
                  <span>{insight.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="deadlines-heading"
        data-testid="deadlines"
        className={`${PANEL} p-6`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="deadlines-heading" className="text-base font-bold text-[var(--text-primary)]">
              Deadlines
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Due dates of open work, excluding {state.columns.at(-1)?.title ?? "done"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onFilterByFocus("soon")}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            <span>Show due soon</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <ul className="grid grid-cols-2 gap-3 lg:col-span-5">
            {deadlineTiles.map(({ label, value, testId, style }) => {
              const Icon = style.icon;
              return (
                <li
                  key={testId}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
                >
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${style.className}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <p
                    data-testid={testId}
                    className="mt-3 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums"
                  >
                    {value}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">{label}</p>
                </li>
              );
            })}
          </ul>

          <div className="lg:col-span-7">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
              Next deadlines
            </h3>
            {deadlines.upcoming.length > 0 ? (
              <ul data-testid="upcoming-list" className="mt-2 divide-y divide-[var(--border-subtle)]">
                {deadlines.upcoming.map(({ card, column, due }) => {
                  const dueStyle = DUE_STYLES[due.status];
                  const DueIcon = dueStyle.icon;
                  const priority = PRIORITY_STYLES[card.priority];
                  const PriorityIcon = priority.icon;
                  const StageIcon = TONE_ICONS[column.tone];
                  return (
                    <li
                      key={card.id}
                      data-testid={`upcoming-${card.id}`}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5"
                    >
                      <span
                        title={due.fullDate}
                        className={`inline-flex w-[8.5rem] shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${dueStyle.className}`}
                      >
                        <DueIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <time dateTime={card.dueDate}>{due.label}</time>
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--text-primary)]">
                        {card.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${priority.className}`}
                      >
                        <PriorityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {priority.label}
                        <span className="sr-only"> priority</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE_STYLES[column.tone].softClass}`}
                      >
                        <StageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {column.title}
                      </span>
                      <span
                        title={card.assignee}
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${TONE_STYLES[column.tone].avatarClass}`}
                      >
                        <span aria-hidden="true">{getInitials(card.assignee)}</span>
                        <span className="sr-only">{card.assignee}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[var(--text-muted)]">
                No open tasks have a due date.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="stage-distribution-heading"
          className={`${PANEL} p-6 lg:col-span-5`}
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
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)]"
            >
              <span>Open board</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="mt-4 flex h-3 overflow-hidden rounded-full bg-[var(--bg-pill)]"
          >
            {metrics.stageBreakdown.map((stage) =>
              stage.count > 0 ? (
                <span
                  key={stage.id}
                  className={TONE_STYLES[stage.tone].barClass}
                  style={{ flexGrow: stage.count }}
                />
              ) : null
            )}
          </div>

          <ul className="mt-4 space-y-3">
            {metrics.stageBreakdown.map((stage) => {
              const style = TONE_STYLES[stage.tone];
              const StageIcon = TONE_ICONS[stage.tone];
              return (
                <li key={stage.id}>
                  <button
                    type="button"
                    onClick={onOpenBoard}
                    className="group w-full rounded-xl p-2 text-left transition-colors hover:bg-[var(--bg-pill)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${style.softClass}`}
                        >
                          <StageIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {stage.title}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${style.softClass}`}
                      >
                        {stage.count} ({stage.sharePercent}%)
                      </span>
                    </div>
                    <progress
                      aria-label={`${stage.title}: ${stage.count} tasks (${stage.sharePercent}%)`}
                      max={Math.max(metrics.totalCards, 1)}
                      value={stage.count}
                      style={{ "--progress-fill": style.cssVar } as React.CSSProperties}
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
          className={`${PANEL} p-6 lg:col-span-7`}
        >
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <h2
              id="team-workload-heading"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              Team Workload
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Assigned tasks per person and where they sit in the workflow
            </p>
          </div>

          {metrics.workloadByAssignee.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Task counts, stage mix, and completion status by responsible person
                </caption>
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] uppercase">
                    <th scope="col" className="py-2.5 pr-4">
                      Contributor
                    </th>
                    <th scope="col" className="min-w-[120px] px-3 py-2.5">
                      Stage mix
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
                    const stagesWithWork = entry.stageMix.filter((stage) => stage.count > 0);
                    return (
                      <tr
                        key={entry.assignee}
                        data-testid={`workload-row-${entry.assignee}`}
                      >
                        <th
                          scope="row"
                          className="py-3 pr-4 font-medium text-[var(--text-primary)]"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${PERSON_AVATAR_CLASS}`}
                            >
                              {getInitials(entry.assignee)}
                            </span>
                            <span>{entry.assignee}</span>
                          </div>
                        </th>
                        <td className="px-3 py-3">
                          <div
                            aria-hidden="true"
                            className="flex h-2.5 overflow-hidden rounded-full bg-[var(--bg-pill)]"
                          >
                            {stagesWithWork.map((stage) => (
                              <span
                                key={stage.id}
                                title={`${stage.title}: ${stage.count}`}
                                className={TONE_STYLES[stage.tone].barClass}
                                style={{ flexGrow: stage.count }}
                              />
                            ))}
                          </div>
                          <span className="sr-only">
                            {stagesWithWork
                              .map((stage) => `${stage.count} in ${stage.title}`)
                              .join(", ")}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[var(--amber-ink)] tabular-nums">
                          {entry.activeCount}
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[var(--green-ink)] tabular-nums">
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
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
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
              No tasks are currently on the board. Add a card or reset sample data to
              populate metrics.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
