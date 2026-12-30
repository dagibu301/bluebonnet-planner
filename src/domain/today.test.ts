import { describe, expect, it } from "vitest";
import type { CalendarEntry } from "./repeat";
import { mostUseful } from "./today";

const entry = (id: string, start: number | null, patch: Partial<CalendarEntry> = {}) =>
  ({ id, title: id, date: "2026-12-30", start, duration: 60, color: "river", done: false, notes: "", repeat: null, ...patch }) as CalendarEntry;
const external = { external: { event: {}, calendar: {} } } as unknown as Partial<CalendarEntry>;
const order = (entries: CalendarEntry[], now = 12 * 60) => mostUseful(entries, now).map((e) => e.id);

describe("today at a glance", () => {
  it("puts overdue tasks first, then the next one, then all-day ones", () => {
    const entries = [entry("evening", 1200), entry("all day", null), entry("overdue", 540), entry("next", 780)];
    expect(order(entries)).toEqual(["overdue", "next", "all day", "evening"]);
  });
  it("counts a task still in progress as the next one", () => {
    expect(order([entry("later", 780), entry("now", 690), entry("all day", null)])).toEqual(["now", "all day", "later"]);
  });
  it("sends what is done to the end", () => {
    expect(order([entry("done", 540, { done: true }), entry("all day", null)])).toEqual(["all day", "done"]);
  });
  it("leaves out events from other calendars once they end", () => {
    expect(order([entry("past", 540, external), entry("meeting", 780, external)])).toEqual(["meeting"]);
  });
});
