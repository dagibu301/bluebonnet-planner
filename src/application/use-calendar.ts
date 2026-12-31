"use client";

import type { DateKey } from "@/domain/entities";
import {
  changeEntry,
  entriesBetween,
  plain,
  removeEntry,
  setDone,
  tidy,
  type CalendarEntry,
  type Changes,
  type Scope,
} from "@/domain/repeat";
import { useAnalytics } from "./analytics";
import { useCalendarData } from "./planner-provider";

const newId = () => crypto.randomUUID();

/** Tasks as they are shown: repeating ones are already split by day. */
export function useCalendar() {
  const { items, save, remove } = useCalendarData();
  const { track } = useAnalytics();
  const seriesOf = (entry: CalendarEntry) =>
    entry.series && items.find((item) => item.id === entry.series?.id);

  /** Applies the changes and returns how to undo them. */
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
      const before =
        series && entry.series
          ? entriesBetween(items, entry.series.date, entry.series.date).find((item) => item.id === entry.id)
          : items.find((item) => item.id === entry.id);
      if (!before && !series) track("item_created", { item: "task" });
      if (entry.done && !before?.done) track("item_completed", { item: "task" });
      return apply(series ? changeEntry(series, entry, scope, newId()) : { save: [tidy(entry)], remove: [] });
    },
    setDone(entry: CalendarEntry, done: boolean) {
      if (done) track("item_completed", { item: "task" });
      const series = seriesOf(entry);
      return apply(
        series && entry.series ? setDone(series, entry.series.date, done) : { save: [{ ...plain(entry), done }], remove: [] },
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
