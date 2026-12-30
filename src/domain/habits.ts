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
  /** Días cumplidos en la semana. */
  done: number;
  target: number;
  met: boolean;
}

/** Avance semanal de un hábito de "N veces por semana"; null si es de días fijos. */
export function weekProgress(habit: Habit, index: LogIndex, date: DateKey, weekStart: 0 | 1): WeekProgress | null {
  if (habit.perWeek === null) return null;
  const done = weekOf(date, weekStart).filter((day) => isDone(habit, index, day)).length;
  return { done, target: habit.perWeek, met: done >= habit.perWeek };
}

/** En flor: se hizo ese día, o la meta de la semana ya está cumplida. */
export const inBloom = (habit: Habit, index: LogIndex, date: DateKey, weekStart: 0 | 1) =>
  isDone(habit, index, date) || (weekProgress(habit, index, date, weekStart)?.met ?? false);

/** Cuánto ha crecido la planta. Una semanal conserva lo avanzado en la semana. */
export function growth(habit: Habit, index: LogIndex, date: DateKey, weekStart: 0 | 1): number {
  if (inBloom(habit, index, date, weekStart)) return 1;
  const week = weekProgress(habit, index, date, weekStart);
  return Math.max(progressOn(habit, index, date), week ? week.done / week.target : 0);
}

/**
 * ¿Cuenta para "todo en flor" hoy? Una semanal solo si ya floreció
 * o si hay que hacerla hoy para alcanzar la meta: descansar no resta.
 */
export function countsToday(habit: Habit, index: LogIndex, today: DateKey, weekStart: 0 | 1): boolean {
  const week = weekProgress(habit, index, today, weekStart);
  if (week === null) return isDue(habit, today);
  const daysLeft = weekOf(today, weekStart).filter((day) => day >= today).length;
  return inBloom(habit, index, today, weekStart) || week.target - week.done >= daysLeft;
}

/**
 * Racha: días seguidos, o semanas seguidas si la meta es semanal.
 * Lo que está en curso todavía no la rompe, y los días en que el hábito no toca se saltan.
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
