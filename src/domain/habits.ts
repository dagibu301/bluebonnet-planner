import { addDays, weekday, weekOf } from "./dates";
import type { DateKey, Habit, HabitLog } from "./entities";

export const logId = (habitId: string, date: DateKey) => `${habitId}:${date}`;

export type LogIndex = ReadonlyMap<string, number>;
export const indexLogs = (logs: readonly HabitLog[]): LogIndex =>
  new Map(logs.map((log) => [logId(log.habitId, log.date), log.count]));

export const countOn = (index: LogIndex, habitId: string, date: DateKey) =>
  index.get(logId(habitId, date)) ?? 0;

export const isDue = (habit: Habit, date: DateKey) =>
  habit.perWeek !== null || habit.days.includes(weekday(date));

export const isDone = (habit: Habit, index: LogIndex, date: DateKey) =>
  countOn(index, habit.id, date) >= habit.target;

export const progressOn = (habit: Habit, index: LogIndex, date: DateKey) =>
  Math.min(1, countOn(index, habit.id, date) / habit.target);

export interface WeekProgress {
  /** Days done in the week. */
  done: number;
  target: number;
  met: boolean;
}

/** Weekly progress of an "N times a week" habit; null if it has fixed days. */
export function weekProgress(habit: Habit, index: LogIndex, date: DateKey, weekStart: 0 | 1): WeekProgress | null {
  if (habit.perWeek === null) return null;
  const done = weekOf(date, weekStart).filter((day) => isDone(habit, index, day)).length;
  return { done, target: habit.perWeek, met: done >= habit.perWeek };
}

/** In bloom: it was done that day, or the week's target is already met. */
export const inBloom = (habit: Habit, index: LogIndex, date: DateKey, weekStart: 0 | 1) =>
  isDone(habit, index, date) || (weekProgress(habit, index, date, weekStart)?.met ?? false);

/** How much the plant has grown. A weekly one keeps the week's progress. */
export function growth(habit: Habit, index: LogIndex, date: DateKey, weekStart: 0 | 1): number {
  if (inBloom(habit, index, date, weekStart)) return 1;
  const week = weekProgress(habit, index, date, weekStart);
  return Math.max(progressOn(habit, index, date), week ? week.done / week.target : 0);
}

/**
 * Does it count toward "everything in bloom" today? A weekly one only if it already bloomed
 * or has to be done today to reach the target: resting doesn't count against you.
 */
export function countsToday(habit: Habit, index: LogIndex, today: DateKey, weekStart: 0 | 1): boolean {
  const week = weekProgress(habit, index, today, weekStart);
  if (week === null) return isDue(habit, today);
  const daysLeft = weekOf(today, weekStart).filter((day) => day >= today).length;
  return inBloom(habit, index, today, weekStart) || week.target - week.done >= daysLeft;
}

/**
 * Streak: days in a row, or weeks in a row if the target is weekly.
 * The current day or week doesn't break it yet, and days when the habit isn't due are skipped.
 */
export function streak(habit: Habit, index: LogIndex, today: DateKey, weekStart: 0 | 1): number {
  if (habit.perWeek !== null) {
    let weeks = weekProgress(habit, index, today, weekStart)?.met ? 1 : 0;
    let cursor = addDays(today, -7);
    while (weekProgress(habit, index, cursor, weekStart)?.met) {
      weeks++;
      cursor = addDays(cursor, -7);
    }
    return weeks;
  }
  let total = isDue(habit, today) && isDone(habit, index, today) ? 1 : 0;
  let cursor = addDays(today, -1);
  // A habit is due at least once a week, so the loop always ends.
  for (;;) {
    if (isDue(habit, cursor)) {
      if (!isDone(habit, index, cursor)) return total;
      total++;
    }
    cursor = addDays(cursor, -1);
  }
}

export const completions = (habit: Habit, logs: readonly HabitLog[], since: DateKey) =>
  logs.filter((l) => l.habitId === habit.id && l.date >= since && l.count >= habit.target).length;

export function activeHabits(habits: readonly Habit[]): Habit[] {
  return habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order);
}
