import { describe, expect, it } from "vitest";
import { externalEntries, joinEntries, type ExternalCalendar, type ExternalEvent } from "./external-calendar";
import { plain, type CalendarEntry } from "./repeat";

const calendars: ExternalCalendar[] = [{ id: "c", name: "Personal", color: "#0088aa", shown: true }];
const event = (patch: Partial<ExternalEvent>): ExternalEvent => ({
  id: "e", calendarId: "c", title: "Appointment", location: "", url: "", allDay: false,
  start: new Date(2027, 0, 5, 9, 30).toISOString(), end: new Date(2027, 0, 5, 10, 30).toISOString(), ...patch,
});
const shape = (patch: Partial<ExternalEvent>, from = "2027-01-01", to = "2027-01-31") =>
  externalEntries([event(patch)], calendars, from, to).map((e) => [e.date, e.start, e.duration]);

describe("external events", () => {
  it("fall on the viewer's local day and time", () => {
    expect(shape({})).toEqual([["2027-01-05", 570, 60]]);
  });
  it("the last day of an all-day event is excluded", () => {
    expect(shape({ allDay: true, start: "2027-01-05", end: "2027-01-06" })).toEqual([["2027-01-05", null, 1440]]);
    expect(shape({ allDay: true, start: "2027-01-05", end: "2027-01-08" })).toHaveLength(3);
  });
  it("one that crosses midnight is split", () => {
    const start = new Date(2027, 0, 5, 22).toISOString();
    expect(shape({ start, end: new Date(2027, 0, 6, 1).toISOString() })).toEqual([
      ["2027-01-05", 1320, 120], ["2027-01-06", 0, 60],
    ]);
    expect(shape({ start, end: new Date(2027, 0, 6, 0).toISOString() })).toEqual([["2027-01-05", 1320, 120]]);
    expect(shape({ start, end: new Date(2027, 0, 8, 1).toISOString() })).toEqual([
      ["2027-01-05", 1320, 120], ["2027-01-06", null, 1440], ["2027-01-07", null, 1440], ["2027-01-08", 0, 60],
    ]);
  });
  it("only shows the requested days and known calendars", () => {
    expect(shape({ allDay: true, start: "2026-12-20", end: "2027-02-20" }, "2027-01-05", "2027-01-07")).toHaveLength(3);
    expect(shape({ calendarId: "other" })).toEqual([]);
  });
  it("one with no duration is still visible", () => {
    const at = new Date(2027, 0, 5, 23, 59).toISOString();
    expect(shape({ start: at, end: at })).toEqual([["2027-01-05", 1425, 15]]);
  });
});

describe("a task added to the other calendar", () => {
  const mine = (patch: Partial<CalendarEntry> = {}): CalendarEntry => ({
    id: "m", title: "Appointment", date: "2027-01-05", start: 570, duration: 60, color: "river", done: false, notes: "", repeat: null, ...patch,
  });
  const theirs = (patch: Partial<ExternalEvent> = {}) => externalEntries([event(patch)], calendars, "2027-01-01", "2027-01-31");

  it("is drawn once, as yours", () => {
    const joined = joinEntries([mine()], theirs());
    expect(joined).toHaveLength(1);
    expect(joined[0]).toMatchObject({ id: "m", copy: { id: "e" } });
    expect(plain(joined[0])).toEqual(mine());
  });
  it("stays apart if the title, time or length is different", () => {
    for (const other of [theirs({ title: "Other" }), theirs({ start: new Date(2027, 0, 5, 9).toISOString() }), theirs({ end: new Date(2027, 0, 5, 12).toISOString() })])
      expect(joinEntries([mine()], other)).toHaveLength(2);
  });
  it("all day only looks at the day", () => {
    const allDay = theirs({ allDay: true, start: "2027-01-05", end: "2027-01-06" });
    expect(joinEntries([mine({ start: null })], allDay)).toHaveLength(1);
    expect(joinEntries([mine()], allDay)).toHaveLength(2);
  });
});
