import { addDays, daysBetween, fromDateKey, startOfWeek, weekday } from "./dates";
import type { CalendarItem, DateKey, Repeat } from "./entities";
import type { ExternalCalendar, ExternalEvent } from "./external-calendar";

/** Lo que se dibuja en el calendario: una tarea suelta o un día concreto de una que se repite. */
export type CalendarEntry = CalendarItem & {
  /** De qué tarea sale y qué día le tocaba. */
  series?: { id: string; date: DateKey };
  /** Viene de otro calendario: se muestra, pero no se edita ni se guarda. */
  external?: { event: ExternalEvent; calendar: ExternalCalendar };
};

/** "one": solo este día. "later": este y los siguientes; lo anterior queda como estaba. */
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
/** El 31 cae en el último día de los meses cortos. */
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

/** Todo lo que cae entre dos fechas, incluidas ambas. */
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

const plain = (entry: CalendarEntry): CalendarItem => {
  const item = { ...entry };
  delete item.series;
  return item;
};

/** Deja una tarea lista para guardar: el primer día cumple la regla y lo hecho va por día. */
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

/** Una tarea a la que ya no le queda ningún día no se conserva. */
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

/** La parte de la tarea anterior a un día. */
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

/** ¿Cambió algo además de marcarla como hecha? */
export const sameContent = (a: CalendarEntry, b: CalendarEntry) =>
  a.title === b.title && a.date === b.date && a.start === b.start && a.duration === b.duration &&
  a.color === b.color && a.notes === b.notes && sameRule(a.repeat, b.repeat);

/** Guarda un día editado de una tarea que se repite. */
export function changeEntry(series: CalendarItem, edited: CalendarEntry, scope: Scope, newId: string): Changes {
  const date = edited.series?.date ?? edited.date;
  if (date === null || series.repeat === null) return { save: [tidy(edited)], remove: [] };
  if (scope === "one") {
    if (sameContent(edited, entryOn(series, date))) return setDone(series, date, edited.done);
    // Conserva el id con que se dibujaba, para no perder el foco al moverla con el teclado.
    return join(removeEntry(series, date, "one"), { save: [{ ...plain(edited), repeat: null }], remove: [] });
  }
  const next = { ...edited, id: newId };
  if (next.date !== null && next.repeat !== null) {
    const shift = daysBetween(date, next.date);
    const moved = (dates: DateKey[]) => dates.filter((d) => d > date).map((d) => addDays(d, shift));
    // Mover un martes al jueves cambia ese día de la regla, no los demás.
    const days =
      shift !== 0 && sameRule(series.repeat, next.repeat)
        ? [...new Set(next.repeat.days.map((d) => (d === weekday(date) ? weekday(next.date!) : d)))]
        : next.repeat.days;
    next.repeat = { ...next.repeat, days, skip: moved(series.repeat.skip), done: moved(series.repeat.done) };
  }
  return join(before(series, date), { save: [tidy(next)], remove: [] });
}
