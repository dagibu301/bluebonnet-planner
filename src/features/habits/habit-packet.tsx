"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useI18n } from "@/application/use-i18n";
import { cx } from "@/components/ui";
import { addDays, weekOf } from "@/domain/dates";
import type { DateKey, Habit } from "@/domain/entities";
import { countOn, growth, isDone, isDue, streak, weekProgress, type LogIndex } from "@/domain/habits";
import { Plant, SPECIES_INFO } from "@/features/scene/plant";

interface Props {
  habit: Habit;
  index: LogIndex;
  today: DateKey;
  weekStart: 0 | 1;
  onCount: (count: number) => void;
}

/** A habit with its plant in an arched niche: it grows with the day's progress. */
export function HabitPacket({ habit, index, today, weekStart, onCount }: Props) {
  const { t, f } = useI18n();
  const count = countOn(index, habit.id, today);
  const done = count >= habit.target;
  const grown = growth(habit, index, today, weekStart);
  const week = weekProgress(habit, index, today, weekStart);
  const { color } = SPECIES_INFO[habit.species];
  const single = habit.target === 1;
  // Same as in the garden: adds one and, for once-a-day habits, tapping again clears it.
  const tap = !done ? () => onCount(count + 1) : single ? () => onCount(0) : undefined;

  return (
    <article className="card flex gap-3 p-2.5 sm:flex-col sm:gap-0">
      {/* Shortcut for touch and mouse. Keyboard and screen reader users have the button below. */}
      <div
        data-tap={tap ? "" : undefined}
        onClick={tap}
        className="flex w-16 shrink-0 items-end justify-center overflow-hidden rounded-t-full rounded-b-[10px] [transition:background-color_500ms,filter_150ms,scale_150ms] data-tap:cursor-pointer data-tap:hover:brightness-95 data-tap:active:scale-[0.98] sm:h-32 sm:w-auto sm:rounded-t-[64px] short:h-22 short:rounded-t-[44px]"
        style={{ background: `color-mix(in oklab, ${color} ${grown >= 1 ? 62 : 22}%, var(--surface))` }}
      >
        <Plant species={habit.species} progress={grown} className="h-20 max-w-none sm:h-28 short:h-20" />
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-col sm:items-stretch sm:px-1.5 sm:pt-3 sm:pb-1.5 short:gap-2.5 short:pt-2.5">
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="leading-snug font-semibold text-balance">{habit.name}</h3>
          <p className="text-sm text-soft">
            {week ? t.habits.thisWeek(week.done, week.target) : t.habits.streakDays(streak(habit, index, today, weekStart))}
          </p>
          <ul className="mt-auto flex gap-1 pt-3 short:pt-2.5" aria-label={t.habits.week}>
          {weekOf(today, weekStart).map((day) => {
            const due = isDue(habit, day);
            const ok = isDone(habit, index, day);
            return (
              <li
                key={day}
                title={f.date(day, { weekday: "long" })}
                className={cx(
                  "h-1.5 flex-1 rounded-full",
                  !due && !ok && "opacity-30",
                  day === today && "outline-1 outline-offset-2 outline-soft",
                )}
                style={{ background: ok ? color : "var(--line)" }}
              >
                <span className="sr-only">
                  {f.date(day, { weekday: "long" })}: {ok ? t.habits.met : due ? t.habits.pending : t.habits.off}
                </span>
              </li>
            );
          })}
          </ul>
        </div>
        {single ? (
          <button
            type="button"
            aria-pressed={done}
            onClick={() => onCount(done ? 0 : 1)}
            className="flex min-h-11 w-31 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-sunken sm:w-auto font-semibold hover:brightness-95 aria-pressed:border-transparent aria-pressed:bg-accent aria-pressed:text-on-accent"
          >
            {done && <Check size={18} strokeWidth={3} aria-hidden />}
            {done ? t.habits.marked : t.habits.mark}
            <span className="sr-only">: {habit.name}</span>
          </button>
        ) : (
          <div
            className={cx(
              "flex min-h-11 w-34 shrink-0 items-center justify-between rounded-xl border sm:w-auto",
              done ? "border-transparent bg-accent text-on-accent" : "border-line bg-sunken",
            )}
          >
            <button
              type="button"
              aria-label={t.habits.minus(habit.name)}
              disabled={count === 0}
              onClick={() => onCount(count - 1)}
              className="grid size-11 shrink-0 place-items-center rounded-xl"
            >
              <Minus size={18} />
            </button>
            <span className="min-w-0 text-center text-sm leading-tight font-semibold tabular-nums">
              {t.common.of(count, habit.target)}
              {habit.unit && <span className="block truncate text-xs font-normal">{habit.unit}</span>}
            </span>
            <button
              type="button"
              aria-label={t.habits.plus(habit.name)}
              onClick={() => onCount(count + 1)}
              className="grid size-11 shrink-0 place-items-center rounded-xl"
            >
              <Plus size={18} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

/** Last few weeks: how much of what was due got done each day. */
export function consistency(habits: Habit[], index: LogIndex, end: DateKey, total: number) {
  return Array.from({ length: total }, (_, i) => {
    const date = addDays(end, i - total + 1);
    // A weekly habit counts the days it was done; resting doesn't fade the color.
    const due = habits.filter(
      (h) => h.createdOn <= date && (h.perWeek === null ? isDue(h, date) : isDone(h, index, date)),
    );
    const done = due.filter((h) => isDone(h, index, date)).length;
    return { date, due: due.length, done };
  });
}
