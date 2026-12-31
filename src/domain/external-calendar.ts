import { addDays, toDateKey } from "./dates";
import { DAY_MINUTES, SNAP } from "./calendar";
import type { CalendarItem, DateKey } from "./entities";
import type { CalendarEntry } from "./repeat";

/** A calendar from another service, Google for now. Read-only: none of this is stored in the app. */
export interface ExternalCalendar {
  id: string;
  name: string;
  /** Hex color it has in its service. */
  color: string;
  /** Whether it is visible there. That is what is shown until the person chooses otherwise. */
  shown: boolean;
}

export interface ExternalEvent {
  id: string;
  calendarId: string;
  /** Empty if the calendar's owner only shares busy times. */
  title: string;
  location: string;
  /** Link to open it in its service. */
  url: string;
  allDay: boolean;
  /** A date if it is all-day; otherwise an instant with its time zone. */
  start: string;
  /** Same as `start`. Exclusive, as Google sends it. */
  end: string;
}

export type ConnectionStatus =
  | "unavailable" /* this installation doesn't have the service set up */
  | "disconnected"
  | "expired" /* there was a connection, but the grant is no longer valid */
  | "connected";

export interface Connection {
  status: ConnectionStatus;
  calendars: ExternalCalendar[];
}

/** Contract with an external calendar. It is only read; to add something, the person does it there. Google implements it today. */
export interface ExternalCalendarSource {
  /** Where the person is sent to give permission. */
  connectUrl: string;
  connection(): Promise<Connection>;
  /** Events that touch any day between `from` and `to`, both included. */
  events(calendarIds: string[], from: DateKey, to: DateKey): Promise<{ events: ExternalEvent[]; failed: string[] }>;
  disconnect(): Promise<void>;
  /** Address that opens the service with a new event filled in. It needs no connection. The task must have a date. */
  newEventUrl(item: CalendarItem): string;
}

/** The grant stopped being valid: the person has to connect again. */
export class ConnectionExpired extends Error {}

const minutesOf = (date: Date) => date.getHours() * 60 + date.getMinutes();

/** Splits each event into the days it covers, in the viewer's local time. */
export function externalEntries(
  events: readonly ExternalEvent[],
  calendars: readonly ExternalCalendar[],
  from: DateKey,
  to: DateKey,
): CalendarEntry[] {
  return events.flatMap((event) => {
    const calendar = calendars.find((c) => c.id === event.calendarId);
    if (!calendar) return [];
    const starts = new Date(event.start);
    const ends = new Date(event.end);
    const first = event.allDay ? event.start : toDateKey(starts);
    let last = event.allDay ? addDays(event.end, -1) : toDateKey(ends);
    // An event ending at midnight doesn't take up the next day.
    if (!event.allDay && last > first && minutesOf(ends) === 0) last = addDays(last, -1);
    if (last < first) last = first;

    const entries: CalendarEntry[] = [];
    for (let day = first > from ? first : from; day <= last && day <= to; day = addDays(day, 1)) {
      const startsToday = !event.allDay && day === first;
      const endsToday = !event.allDay && day === last;
      const start = startsToday ? minutesOf(starts) : 0;
      const end = endsToday && toDateKey(ends) === day ? minutesOf(ends) : DAY_MINUTES;
      const wholeDay = event.allDay || (!startsToday && !endsToday);
      entries.push({
        id: `${event.calendarId}/${event.id}@${day}`,
        title: event.title,
        date: day,
        start: wholeDay ? null : Math.min(start, DAY_MINUTES - SNAP),
        duration: wholeDay ? DAY_MINUTES : Math.max(SNAP, end - start),
        color: "river",
        done: false,
        notes: "",
        repeat: null,
        external: { event, calendar },
      });
    }
    return entries;
  });
}

/**
 * Joins your tasks with the external events. A task that was also added to the other calendar is the same
 * plan, so it is drawn once: same title, day, time and length.
 */
export function joinEntries(own: readonly CalendarEntry[], external: readonly CalendarEntry[]): CalendarEntry[] {
  const same = (a: CalendarEntry, b: CalendarEntry) =>
    a.date === b.date && a.start === b.start && a.title.trim() === b.title.trim() && (a.start === null || a.duration === b.duration);
  return [
    ...own.map((entry) => {
      const copy = external.find((other) => same(entry, other))?.external?.event;
      return copy ? { ...entry, copy } : entry;
    }),
    ...external.filter((other) => !own.some((entry) => same(entry, other))),
  ];
}
