import type { DateKey, Scene } from "./entities";

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Mediodía local, para que el cambio de horario nunca mueva la fecha. */
export function fromDateKey(key: DateKey): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(key: DateKey, amount: number): DateKey {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function addMonths(key: DateKey, amount: number): DateKey {
  const date = fromDateKey(key);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + amount);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, last));
  return toDateKey(date);
}

/** Días de `from` a `to`. El redondeo absorbe los cambios de horario. */
export const daysBetween = (from: DateKey, to: DateKey) =>
  Math.round((fromDateKey(to).getTime() - fromDateKey(from).getTime()) / 86_400_000);

export const weekday = (key: DateKey) => fromDateKey(key).getDay();

export function startOfWeek(key: DateKey, weekStart: 0 | 1): DateKey {
  return addDays(key, -((weekday(key) - weekStart + 7) % 7));
}

export function weekOf(key: DateKey, weekStart: 0 | 1): DateKey[] {
  const first = startOfWeek(key, weekStart);
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
}

/** Semanas completas que cubren el mes. */
export function monthGrid(key: DateKey, weekStart: 0 | 1): DateKey[] {
  const month = key.slice(0, 7);
  const days: DateKey[] = [];
  let cursor = startOfWeek(`${month}-01`, weekStart);
  do {
    for (let i = 0; i < 7; i++) days.push(addDays(cursor, i));
    cursor = addDays(cursor, 7);
  } while (cursor.slice(0, 7) === month);
  return days;
}

/** 570 → "09:30", para <input type="time">. */
export const toTimeInput = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
export function fromTimeInput(value: string): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function sceneForHour(hour: number): Scene {
  if (hour >= 5 && hour < 9) return "amanecer";
  if (hour >= 9 && hour < 17) return "dia";
  if (hour >= 17 && hour < 20) return "atardecer";
  return "noche";
}

export function partOfDay(hour: number): "morning" | "afternoon" | "evening" {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}
