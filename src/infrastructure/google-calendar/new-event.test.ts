import { describe, expect, it } from "vitest";
import type { CalendarItem, Repeat } from "@/domain/entities";
import { newEventUrl } from "./new-event";

const item = (patch: Partial<CalendarItem>): CalendarItem => ({
  id: "a", title: "Yoga & tea", date: "2027-01-05", start: 570, duration: 45, color: "river", done: false, notes: "", repeat: null, ...patch,
});
const every = (patch: Partial<Repeat>): Repeat => ({ every: "day", interval: 1, days: [], until: null, skip: [], done: [], ...patch });
const params = (patch: Partial<CalendarItem>) => new URL(newEventUrl(item(patch), "America/Chicago")).searchParams;

describe("adding to Google Calendar", () => {
  it("fills in the title, time, zone and notes", () => {
    const p = params({ notes: "Bring\nthe mat" });
    expect(newEventUrl(item({}), "America/Chicago")).toMatch(/^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE&/);
    expect(p.get("text")).toBe("Yoga & tea");
    expect(p.get("dates")).toBe("20270105T093000/20270105T101500");
    expect(p.get("ctz")).toBe("America/Chicago");
    expect(p.get("details")).toBe("Bring\nthe mat");
    expect(p.has("recur")).toBe(false);
  });
  it("one ending at midnight ends the next day", () => {
    expect(params({ date: "2027-01-31", start: 1380, duration: 60 }).get("dates")).toBe("20270131T230000/20270201T000000");
  });
  it("all day excludes the last day, as Google expects", () => {
    expect(params({ date: "2026-12-31", start: null }).get("dates")).toBe("20261231/20270101");
  });
  it("repeats the same way", () => {
    const recur = (patch: Partial<CalendarItem>) => params(patch).get("recur");
    expect(recur({ repeat: every({}) })).toBe("RRULE:FREQ=DAILY");
    expect(recur({ repeat: every({ every: "week", interval: 2, days: [4, 2] }) })).toBe("RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH;WKST=MO");
    expect(recur({ repeat: every({ every: "month" }) })).toBe("RRULE:FREQ=MONTHLY;BYMONTHDAY=5");
    expect(recur({ date: "2027-01-31", repeat: every({ every: "month" }) })).toBe("RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1");
    expect(recur({ date: "2028-02-29", repeat: every({ every: "year" }) })).toBe("RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1");
    expect(recur({ start: null, repeat: every({ until: "2027-02-01" }) })).toBe("RRULE:FREQ=DAILY;UNTIL=20270201");
    expect(recur({ repeat: every({ until: "2027-02-01" }) })).toMatch(/^RRULE:FREQ=DAILY;UNTIL=2027020\dT\d{6}Z$/);
  });
  it("needs a date", () => {
    expect(() => newEventUrl(item({ date: null }), "UTC")).toThrow();
  });
});
