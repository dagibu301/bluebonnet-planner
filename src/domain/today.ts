import { byTime } from "./calendar";
import type { CalendarEntry } from "./repeat";

const isOver = (entry: CalendarEntry, now: number) => entry.start !== null && entry.start + entry.duration <= now;

/**
 * Today's entries with the most useful ones first: overdue tasks, whatever comes next, all-day
 * tasks, the rest of the day and, last, what is already done. Outside events that ended are left out.
 */
export function mostUseful(entries: CalendarEntry[], now: number): CalendarEntry[] {
  const sorted = entries.filter((entry) => !(entry.external && isOver(entry, now))).sort(byTime);
  const next = sorted.find((entry) => !entry.done && entry.start !== null && !isOver(entry, now));
  const rank = (entry: CalendarEntry) => {
    if (entry.done) return 4;
    if (entry === next) return 1;
    if (entry.start === null) return entry.external ? 3 : 2;
    return isOver(entry, now) ? 0 : 3;
  };
  return sorted.map((entry, i) => ({ entry, i })).sort((a, b) => rank(a.entry) - rank(b.entry) || a.i - b.i).map(({ entry }) => entry);
}
