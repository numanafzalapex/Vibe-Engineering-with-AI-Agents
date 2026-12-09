"use client";

import { useEffect, useState } from "react";
import { CalendarX2, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from "lucide-react";
import { BOARD_CONFIG } from "@/config/board.config";
import { PERSON_AVATAR_CLASS } from "@/config/theme.config";
import { getInitials } from "@/lib/initials";

interface StandupBarProps {
  speakers: string[];
  speakerIndex: number;
  activeSpeakerTaskCount: number;
  activeSpeakerOverdueCount: number;
  onPrevSpeaker: () => void;
  onNextSpeaker: () => void;
  onExit: () => void;
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function StandupBar({
  speakers,
  speakerIndex,
  activeSpeakerTaskCount,
  activeSpeakerOverdueCount,
  onPrevSpeaker,
  onNextSpeaker,
  onExit,
}: StandupBarProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(
    BOARD_CONFIG.standupSecondsPerPerson
  );
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  const currentSpeaker = speakers[speakerIndex] ?? null;
  if (!currentSpeaker) return null;

  const isOvertime = secondsLeft === 0;

  function handleStep(direction: "prev" | "next") {
    setRunning(false);
    setSecondsLeft(BOARD_CONFIG.standupSecondsPerPerson);
    if (direction === "prev") {
      onPrevSpeaker();
    } else {
      onNextSpeaker();
    }
  }

  return (
    <section
      aria-label="Daily standup spotlight controls"
      data-testid="standup-bar"
      className="kanban-surface mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-header)] px-4 py-3"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${PERSON_AVATAR_CLASS}`}
        >
          {getInitials(currentSpeaker)}
        </span>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[var(--accent-ink)] uppercase">
              Standup Spotlight
            </span>
            <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              Speaker {speakerIndex + 1} of {speakers.length}
            </span>
          </div>
          <p
            data-testid="standup-speaker-name"
            className="mt-0.5 text-sm font-bold text-[var(--text-primary)]"
          >
            {currentSpeaker}{" "}
            <span className="font-normal text-[var(--text-secondary)]">
              ({activeSpeakerTaskCount}{" "}
              {activeSpeakerTaskCount === 1 ? "task" : "tasks"} highlighted)
            </span>
            {activeSpeakerOverdueCount > 0 && (
              <span
                data-testid="standup-overdue"
                className="ml-2 inline-flex items-center gap-1 rounded-full bg-[var(--danger-soft)] px-2 py-0.5 align-middle text-[11px] font-semibold text-[var(--danger)]"
              >
                <CalendarX2 className="h-3.5 w-3.5" aria-hidden="true" />
                {activeSpeakerOverdueCount} overdue
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-bold tabular-nums ${
            isOvertime
              ? "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-primary)]"
          }`}
          aria-label={`Standup timer ${formatSeconds(secondsLeft)}`}
        >
          <span data-testid="standup-timer">{formatSeconds(secondsLeft)}</span>
          <button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            aria-label={running ? "Pause standup timer" : "Start standup timer"}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-[var(--bg-pill)]"
          >
            {running ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(BOARD_CONFIG.standupSecondsPerPerson);
            }}
            aria-label="Reset standup timer"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-[var(--bg-pill)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleStep("prev")}
          data-testid="standup-prev"
          aria-label="Previous speaker"
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-pill)]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={() => handleStep("next")}
          data-testid="standup-next"
          aria-label="Next speaker"
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity hover:opacity-90"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onExit}
          data-testid="standup-exit"
          aria-label="Exit standup mode"
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Exit</span>
        </button>
      </div>
    </section>
  );
}
