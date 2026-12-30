"use client";

import type { DateKey } from "@/domain/entities";
import {
  changeEntry,
  entriesBetween,
  removeEntry,
  setDone,
  tidy,
  type CalendarEntry,
  type Changes,
  type Scope,
} from "@/domain/repeat";
import { useCalendarData } from "./planner-provider";

const newId = () => crypto.randomUUID();

/** Las tareas tal como se ven: las que se repiten ya vienen separadas por día. */
export function useCalendar() {
  const { items, save, remove } = useCalendarData();
  const seriesOf = (entry: CalendarEntry) =>
    entry.series && items.find((item) => item.id === entry.series?.id);

  /** Aplica los cambios y devuelve cómo deshacerlos. */
  const apply = (changes: Changes) => {
    const touched = [...changes.save.map((item) => item.id), ...changes.remove];
    const previous = items.filter((item) => touched.includes(item.id));
    changes.save.forEach(save);
    changes.remove.forEach(remove);
    return () => {
      previous.forEach(save);
      touched.filter((id) => !previous.some((item) => item.id === id)).forEach(remove);
    };
  };

  return {
    unscheduled: items.filter((item) => item.date === null && !item.done),
    between: (from: DateKey, to: DateKey) => entriesBetween(items, from, to),
    save(entry: CalendarEntry, scope: Scope = "one") {
      const series = seriesOf(entry);
      return apply(series ? changeEntry(series, entry, scope, newId()) : { save: [tidy(entry)], remove: [] });
    },
    setDone(entry: CalendarEntry, done: boolean) {
      const series = seriesOf(entry);
      return apply(
        series && entry.series ? setDone(series, entry.series.date, done) : { save: [{ ...entry, done }], remove: [] },
      );
    },
    remove(entry: CalendarEntry, scope: Scope = "one") {
      const series = seriesOf(entry);
      return apply(
        series && entry.series ? removeEntry(series, entry.series.date, scope) : { save: [], remove: [entry.id] },
      );
    },
  };
}
