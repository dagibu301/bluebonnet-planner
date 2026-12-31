import {
  ConnectionExpired,
  type Connection,
  type ExternalCalendarSource,
  type ExternalEvent,
} from "@/domain/external-calendar";
import { addDays, fromDateKey } from "@/domain/dates";
import type { DateKey } from "@/domain/entities";
import { newEventUrl } from "./new-event";

/** Local midnight of that day, as an instant. */
const midnight = (key: DateKey) => {
  const date = fromDateKey(key);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
};

async function call(path: string, body?: unknown) {
  const response = await fetch(`/api/google/${path}`, {
    cache: "no-store",
    ...(body !== undefined && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!response.ok) throw new Error(`Google Calendar: ${response.status}`);
  return response.json();
}

/** Talks to our own server; Google's tokens never reach the browser. */
export const googleCalendar: ExternalCalendarSource = {
  connectUrl: "/api/google/connect",
  async connection() {
    const { status, calendars = [] } = (await call("status")) as Partial<Connection> & Pick<Connection, "status">;
    return { status, calendars };
  },
  async events(calendars, from, to) {
    const result = (await call("events", { calendars, from: midnight(from), to: midnight(addDays(to, 1)) })) as {
      status: Connection["status"];
      events: ExternalEvent[];
      failed: string[];
    };
    if (result.status !== "connected") throw new ConnectionExpired();
    return { events: result.events, failed: result.failed };
  },
  async disconnect() {
    await call("disconnect", {});
  },
  newEventUrl: (item) => newEventUrl(item, Intl.DateTimeFormat().resolvedOptions().timeZone),
};
