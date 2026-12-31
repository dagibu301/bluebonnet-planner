import { addDays, daysBetween, fromDateKey, startOfWeek, weekday } from "./dates";
import type { CalendarItem, DateKey, Repeat } from "./entities";
import type { ExternalCalendar, ExternalEvent } from "./external-calendar";

/** What the calendar draws: a single task or one specific day of a repeating one. */
export type CalendarEntry = CalendarItem & {
  /** Which task it comes from and which day it was due. */
  series?: { id: string; date: DateKey };
  /** Comes from another calendar: it is shown, but not edited or saved. */
  external?: { event: ExternalEvent; calendar: ExternalCalendar };
  /** The same task in another calendar, when the person added it there. */
  copy?: ExternalEvent;
};

/** "one": only this day. "later": this one and the following; earlier ones stay as they were. */
export type Scope = "one" | "later";

export interface Changes {
  save: CalendarItem[];
  remove: string[];
}

const monthOf = (key: DateKey) => Number(key.slice(0, 4)) * 12 + Number(key.slice(5, 7)) - 1;
const lastDayOfMonth = (key: DateKey) => {
  const date = fromDateKey(key);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};
/** The 31st falls on the last day of short months. */
const sameDayOfMonth = (first: DateKey, key: DateKey) =>
  Number(key.slice(8)) === Math.min(Number(first.slice(8)), lastDayOfMonth(key));

function matches(first: DateKey, rule: Repeat, date: DateKey): boolean {
  switch (rule.every) {
    case "day":
      return daysBetween(first, date) % rule.interval === 0;
    case "week":
      return (
        rule.days.includes(weekday(date)) &&
        (daysBetween(startOfWeek(first, 1), startOfWeek(date, 1)) / 7) % rule.interval === 0
      );
    case "month":
      return sameDayOfMonth(first, date) && (monthOf(date) - monthOf(first)) % rule.interval === 0;
    case "year":
      return sameDayOfMonth(first, date) && (monthOf(date) - monthOf(first)) % (12 * rule.interval) === 0;
  }
}

export function occursOn(item: CalendarItem, date: DateKey): boolean {
  const { date: first, repeat } = item;
  if (first === null || repeat === null) return first === date;
  if (date < first || (repeat.until !== null && date > repeat.until)) return false;
  return !repeat.skip.includes(date) && matches(first, repeat, date);
}

const entryOn = (item: CalendarItem, date: DateKey): CalendarEntry => ({
  ...item,
  id: `${item.id}@${date}`,
  date,
  done: item.repeat?.done.includes(date) ?? false,
  series: { id: item.id, date },
});

/** Everything that falls between two dates, both included. */
export function entriesBetween(items: readonly CalendarItem[], from: DateKey, to: DateKey): CalendarEntry[] {
  return items.flatMap((item) => {
    if (item.date === null || item.date > to) return [];
    if (item.repeat === null) return item.date >= from ? [item] : [];
    const entries: CalendarEntry[] = [];
    for (let day = item.date > from ? item.date : from; day <= to; day = addDays(day, 1)) {
      if (occursOn(item, day)) entries.push(entryOn(item, day));
    }
    return entries;
  });
}

/** Only what is stored, without what was worked out to draw it. */
export const plain = (entry: CalendarEntry): CalendarItem => {
  const item = { ...entry };
  delete item.series;
  delete item.external;
  delete item.copy;
  return item;
};

/** Makes a task ready to save: the first day follows the rule and "done" is tracked per day. */
export function tidy(entry: CalendarEntry): CalendarItem {
  const item = plain(entry);
  if (item.date === null || item.repeat === null) return { ...item, repeat: null };
  let date = item.date;
  const repeat = { ...item.repeat };
  if (repeat.every === "week") {
    if (repeat.days.length === 0) repeat.days = [weekday(date)];
    while (!repeat.days.includes(weekday(date))) date = addDays(date, 1);
  } else repeat.days = [];
  if (repeat.until !== null && repeat.until < date) repeat.until = date;
  repeat.done = [...new Set(item.done ? [...repeat.done, date] : repeat.done)].filter((d) => d >= date);
  repeat.skip = repeat.skip.filter((d) => d > date);
  return { ...item, date, done: false, repeat };
}

const withRule = (series: CalendarItem, patch: Partial<Repeat>): CalendarItem => ({
  ...series,
  repeat: series.repeat && { ...series.repeat, ...patch },
});

/** A task with no days left is not kept. */
function keep(series: CalendarItem): Changes {
  const until = series.repeat?.until;
  if (until && series.date && entriesBetween([series], series.date, until).length === 0) {
    return { save: [], remove: [series.id] };
  }
  return { save: [series], remove: [] };
}

const join = (...all: Changes[]): Changes => ({
  save: all.flatMap((c) => c.save),
  remove: all.flatMap((c) => c.remove),
});

/** The part of the task before a given day. */
function before(series: CalendarItem, date: DateKey): Changes {
  if (series.date === null || date <= series.date) return { save: [], remove: [series.id] };
  return keep(
    withRule(series, {
      until: addDays(date, -1),
      skip: series.repeat?.skip.filter((d) => d < date) ?? [],
      done: series.repeat?.done.filter((d) => d < date) ?? [],
    }),
  );
}

export function setDone(series: CalendarItem, date: DateKey, done: boolean): Changes {
  const rest = series.repeat?.done.filter((d) => d !== date) ?? [];
  return { save: [withRule(series, { done: done ? [...rest, date] : rest })], remove: [] };
}

export function removeEntry(series: CalendarItem, date: DateKey, scope: Scope): Changes {
  if (scope === "later") return before(series, date);
  return keep(
    withRule(series, {
      skip: [...(series.repeat?.skip ?? []), date],
      done: series.repeat?.done.filter((d) => d !== date) ?? [],
    }),
  );
}

const rule = (repeat: Repeat | null) =>
  repeat && JSON.stringify([repeat.every, repeat.interval, [...repeat.days].sort(), repeat.until]);
export const sameRule = (a: Repeat | null, b: Repeat | null) => rule(a) === rule(b);

/** Did anything change besides marking it done? */
export const sameContent = (a: CalendarEntry, b: CalendarEntry) =>
  a.title === b.title && a.date === b.date && a.start === b.start && a.duration === b.duration &&
  a.color === b.color && a.notes === b.notes && sameRule(a.repeat, b.repeat);

/** Saves one edited day of a repeating task. */
export function changeEntry(series: CalendarItem, edited: CalendarEntry, scope: Scope, newId: string): Changes {
  const date = edited.series?.date ?? edited.date;
  if (date === null || series.repeat === null) return { save: [tidy(edited)], remove: [] };
  if (scope === "one") {
    if (sameContent(edited, entryOn(series, date))) return setDone(series, date, edited.done);
    // Keeps the id it was drawn with, so focus isn't lost when moving it with the keyboard.
    return join(removeEntry(series, date, "one"), { save: [{ ...plain(edited), repeat: null }], remove: [] });
  }
  const next = { ...edited, id: newId };
  if (next.date !== null && next.repeat !== null) {
    const shift = daysBetween(date, next.date);
    const moved = (dates: DateKey[]) => dates.filter((d) => d > date).map((d) => addDays(d, shift));
    // Moving a Tuesday to Thursday changes that day of the rule, not the others.
    const days =
      shift !== 0 && sameRule(series.repeat, next.repeat)
        ? [...new Set(next.repeat.days.map((d) => (d === weekday(date) ? weekday(next.date!) : d)))]
        : next.repeat.days;
    next.repeat = { ...next.repeat, days, skip: moved(series.repeat.skip), done: moved(series.repeat.done) };
  }
  return join(before(series, date), { save: [tidy(next)], remove: [] });
}
