"use client";

import { Check, Flame, Minus, Plus } from "lucide-react";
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

/** A habit in a strip: its plant in a niche, the week so far and a button for today. */
export function HabitPacket({ habit, index, today, weekStart, onCount }: Props) {
  const { t, f } = useI18n();
  const count = countOn(index, habit.id, today);
  const done = count >= habit.target;
  const grown = growth(habit, index, today, weekStart);
  const week = weekProgress(habit, index, today, weekStart);
  const run = streak(habit, index, today, weekStart);
  const { color } = SPECIES_INFO[habit.species];
  const single = habit.target === 1;
  const amount = `${t.common.of(count, habit.target)}${habit.unit && ` ${habit.unit}`}`;
  // Same as in the garden: adds one and, for once-a-day habits, tapping again clears it.
  const tap = !done ? () => onCount(count + 1) : single ? () => onCount(0) : undefined;

  return (
    <article className="card @container p-2.5">
      <div className="flex items-center gap-3">
        {/* Shortcut for touch and mouse. Keyboard and screen reader users have the button beside it. */}
        <div
          data-tap={tap ? "" : undefined}
          data-track={tap && "card_habit"}
          onClick={tap}
          className="flex h-16 w-13 shrink-0 items-end justify-center overflow-hidden rounded-t-(--round-niche) rounded-b-[10px] [transition:background-color_500ms,filter_150ms,scale_150ms] data-tap:cursor-pointer data-tap:hover:brightness-95 data-tap:active:scale-[0.97]"
          style={{ background: `color-mix(in oklab, ${color} ${grown >= 1 ? 62 : 22}%, var(--surface))` }}
        >
          <Plant species={habit.species} progress={grown} className="h-[62px] max-w-none" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 title={habit.name} className="line-clamp-2 text-[15px] leading-tight font-semibold break-words">
            {habit.name}
          </h3>
          {!single && <p className="sr-only">{amount}</p>}
          <div className="mt-2 flex items-center gap-2.5">
            <ul className="flex max-w-36 flex-1 gap-[3px]" aria-label={t.habits.week}>
              {weekOf(today, weekStart).map((day) => {
                const due = isDue(habit, day);
                const ok = isDone(habit, index, day);
                return (
                  <li
                    key={day}
                    title={f.date(day, { weekday: "long" })}
                    className={cx("h-1.5 flex-1 rounded-(--round-dot)", !due && !ok && "opacity-30", day === today && "ring-1 ring-soft/70")}
                    // Today waits in a pale shade of the habit's own color, with a thin edge right against it.
                    style={{ background: ok ? color : day === today && due ? `color-mix(in oklab, ${color} 42%, var(--surface))` : "var(--line)" }}
                  >
                    <span className="sr-only">
                      {f.date(day, { weekday: "long" })}: {ok ? t.habits.met : due ? t.habits.pending : t.habits.off}
                    </span>
                  </li>
                );
              })}
            </ul>
            {(week || run > 0) && (
              <p title={week ? t.habits.thisWeek(week.done, week.target) : t.habits.streakDays(run)} className="flex shrink-0 items-center gap-0.5 text-[13px] leading-none font-semibold text-soft tabular-nums">
                <span aria-hidden className="flex items-center gap-0.5">
                  {week ? `${week.done}/${week.target}` : <><Flame size={13} /> {run}</>}
                </span>
                <span className="sr-only">{week ? t.habits.thisWeek(week.done, week.target) : t.habits.streakDays(run)}</span>
              </p>
            )}
          </div>
        </div>
        {single ? (
          <button
            type="button"
            aria-pressed={done}
            data-track="card_habit"
            title={done ? t.habits.marked : t.habits.mark}
            onClick={() => onCount(done ? 0 : 1)}
            className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-sunken text-soft/55 hover:text-ink aria-pressed:border-transparent aria-pressed:bg-accent aria-pressed:text-on-accent"
          >
            <Check size={20} strokeWidth={3} aria-hidden />
            <span className="sr-only">{`${done ? t.habits.marked : t.habits.mark}: ${habit.name}`}</span>
          </button>
        ) : (
          // Stacked in narrow cards, side by side where there is room.
          <div
            className={cx(
              "flex w-11 shrink-0 flex-col-reverse overflow-hidden rounded-xl border @min-[330px]:w-auto @min-[330px]:flex-row",
              done ? "border-transparent bg-accent text-on-accent" : "border-line bg-sunken",
            )}
          >
            <button
              type="button"
              aria-label={t.habits.minus(habit.name)}
              disabled={count === 0}
              data-track="card_habit_minus"
              onClick={() => onCount(count - 1)}
              className="grid h-6 place-items-center disabled:opacity-35 @min-[330px]:size-11"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              aria-label={t.habits.plus(habit.name)}
              data-track="card_habit"
              onClick={() => onCount(count + 1)}
              className="flex h-10 flex-col items-center justify-center text-[13px] leading-none font-semibold tabular-nums @min-[330px]:h-11 @min-[330px]:flex-row-reverse @min-[330px]:gap-3 @min-[330px]:pr-3.5"
            >
              <Plus size={15} className="shrink-0" />
              <span className="mt-0.5 @min-[330px]:hidden">{`${count}/${habit.target}`}</span>
              <span className="hidden text-center text-sm leading-tight @min-[330px]:block">
                {t.common.of(count, habit.target)}
                {habit.unit && <span className="block max-w-20 truncate text-xs font-normal">{habit.unit}</span>}
              </span>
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
