import { addDays, toDateKey } from "./dates";
import { DAY_MINUTES, SNAP } from "./calendar";
import type { DateKey } from "./entities";
import type { CalendarEntry } from "./repeat";

/** Un calendario de otro servicio, por ahora Google. Solo se lee: nada de esto se guarda en la app. */
export interface ExternalCalendar {
  id: string;
  name: string;
  /** Color hexadecimal que tiene en su servicio. */
  color: string;
  /** Si allá está visible. Es lo que se muestra mientras la persona no elija otra cosa. */
  shown: boolean;
}

export interface ExternalEvent {
  id: string;
  calendarId: string;
  /** Vacío si el dueño del calendario solo comparte que está ocupado. */
  title: string;
  location: string;
  /** Enlace para abrirlo en su servicio. */
  url: string;
  allDay: boolean;
  /** Fecha si es de todo el día; si no, instante con su zona horaria. */
  start: string;
  /** Igual que `start`. No incluido, como lo manda Google. */
  end: string;
}

export type ConnectionStatus =
  | "unavailable" /* esta instalación no tiene configurado el servicio */
  | "disconnected"
  | "expired" /* hubo conexión, pero el permiso ya no vale */
  | "connected";

export interface Connection {
  status: ConnectionStatus;
  calendars: ExternalCalendar[];
}

/** Contrato para leer un calendario de afuera. Hoy lo cumple Google. */
export interface ExternalCalendarSource {
  /** A dónde se manda a la persona para dar permiso. */
  connectUrl: string;
  connection(): Promise<Connection>;
  /** Eventos que tocan algún día entre `from` y `to`, incluidos ambos. */
  events(calendarIds: string[], from: DateKey, to: DateKey): Promise<{ events: ExternalEvent[]; failed: string[] }>;
  disconnect(): Promise<void>;
}

/** El permiso dejó de valer: hay que conectar otra vez. */
export class ConnectionExpired extends Error {}

const minutesOf = (date: Date) => date.getHours() * 60 + date.getMinutes();

/** Reparte cada evento en los días que ocupa, en la hora local de quien mira. */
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
    // Lo que termina a medianoche no ocupa el día siguiente.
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
        color: "rio",
        done: false,
        notes: "",
        repeat: null,
        external: { event, calendar },
      });
    }
    return entries;
  });
}
