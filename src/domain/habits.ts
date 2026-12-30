import { addDays, weekday } from "./dates";
import type { DateKey, Habit, HabitLog } from "./entities";

export const logId = (habitId: string, date: DateKey) => `${habitId}:${date}`;

export type LogIndex = ReadonlyMap<string, number>;
export const indexLogs = (logs: readonly HabitLog[]): LogIndex =>
  new Map(logs.map((log) => [logId(log.habitId, log.date), log.count]));

export const countOn = (index: LogIndex, habitId: string, date: DateKey) =>
  index.get(logId(habitId, date)) ?? 0;

export const isDue = (habit: Habit, date: DateKey) => habit.days.includes(weekday(date));

export const isDone = (habit: Habit, index: LogIndex, date: DateKey) =>
  countOn(index, habit.id, date) >= habit.target;

export const progressOn = (habit: Habit, index: LogIndex, date: DateKey) =>
  Math.min(1, countOn(index, habit.id, date) / habit.target);

/**
 * Días seguidos cumplidos. Hoy todavía no rompe la racha si está pendiente,
 * y los días en que el hábito no toca se saltan.
 */
export function streak(habit: Habit, index: LogIndex, today: DateKey): number {
  let total = isDue(habit, today) && isDone(habit, index, today) ? 1 : 0;
  let cursor = addDays(today, -1);
  // Un hábito toca al menos una vez por semana, así que el bucle siempre termina.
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
