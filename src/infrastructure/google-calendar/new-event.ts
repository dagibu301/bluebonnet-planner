import { addDays, fromDateKey } from "@/domain/dates";
import type { CalendarItem, DateKey, Repeat } from "@/domain/entities";

const DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
/** Keeps the address within what browsers and Google accept. */
const MAX_NOTES = 1500;

const pad = (n: number) => String(n).padStart(2, "0");
const day = (date: DateKey) => date.replaceAll("-", "");
/** 570 minutes on 2027-01-05 → "20270105T093000". Midnight belongs to the next day. */
const moment = (date: DateKey, minutes: number): string =>
  minutes >= 1440 ? moment(addDays(date, 1), minutes - 1440) : `${day(date)}T${pad(Math.floor(minutes / 60))}${pad(minutes % 60)}00`;

/** The 31st falls on the last day of short months here; Google would skip them unless told this way. */
const monthDay = (date: DateKey) => {
  const n = Number(date.slice(8));
  if (n <= 28) return `BYMONTHDAY=${n}`;
  return `BYMONTHDAY=${Array.from({ length: n - 27 }, (_, i) => 28 + i).join(",")};BYSETPOS=-1`;
};

function rule(date: DateKey, repeat: Repeat, allDay: boolean): string {
  const parts = { day: ["DAILY"], week: ["WEEKLY"], month: ["MONTHLY"], year: ["YEARLY"] }[repeat.every].map((f) => `FREQ=${f}`);
  if (repeat.interval > 1) parts.push(`INTERVAL=${repeat.interval}`);
  if (repeat.every === "week") parts.push(`BYDAY=${[...repeat.days].sort().map((d) => DAYS[d]).join(",")}`, "WKST=MO");
  if (repeat.every === "month") parts.push(monthDay(date));
  if (repeat.every === "year") parts.push(`BYMONTH=${Number(date.slice(5, 7))}`, monthDay(date));
  if (repeat.until !== null) {
    const end = fromDateKey(repeat.until);
    end.setHours(23, 59, 59, 0);
    parts.push(`UNTIL=${allDay ? day(repeat.until) : end.toISOString().replace(/[-:]|\.\d+/g, "")}`);
  }
  return `RRULE:${parts.join(";")}`;
}

/**
 * Google Calendar's "new event" page with everything filled in. Nothing is saved until the person does it there,
 * which is why it needs no permission. Days skipped in a repeating task can't be sent this way.
 */
export function newEventUrl(item: CalendarItem, timeZone: string): string {
  const { date, start, repeat } = item;
  if (date === null) throw new Error("A task without a date can't be added to Google Calendar.");
  const allDay = start === null;
  const url = new URL("https://calendar.google.com/calendar/render");
  url.search = new URLSearchParams({
    action: "TEMPLATE",
    text: item.title,
    dates: allDay ? `${day(date)}/${day(addDays(date, 1))}` : `${moment(date, start)}/${moment(date, start + item.duration)}`,
    ctz: timeZone,
    ...(item.notes && { details: item.notes.slice(0, MAX_NOTES) }),
    ...(repeat && { recur: rule(date, repeat, allDay) }),
  }).toString();
  return url.toString();
}
