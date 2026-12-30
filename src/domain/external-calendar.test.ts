import { describe, expect, it } from "vitest";
import { externalEntries, type ExternalCalendar, type ExternalEvent } from "./external-calendar";

const calendars: ExternalCalendar[] = [{ id: "c", name: "Personal", color: "#0088aa", shown: true }];
const event = (patch: Partial<ExternalEvent>): ExternalEvent => ({
  id: "e", calendarId: "c", title: "Cita", location: "", url: "", allDay: false,
  start: new Date(2027, 0, 5, 9, 30).toISOString(), end: new Date(2027, 0, 5, 10, 30).toISOString(), ...patch,
});
const shape = (patch: Partial<ExternalEvent>, from = "2027-01-01", to = "2027-01-31") =>
  externalEntries([event(patch)], calendars, from, to).map((e) => [e.date, e.start, e.duration]);

describe("eventos de afuera", () => {
  it("caen en el día y la hora local de quien mira", () => {
    expect(shape({})).toEqual([["2027-01-05", 570, 60]]);
  });
  it("el último día de uno de todo el día no se incluye", () => {
    expect(shape({ allDay: true, start: "2027-01-05", end: "2027-01-06" })).toEqual([["2027-01-05", null, 1440]]);
    expect(shape({ allDay: true, start: "2027-01-05", end: "2027-01-08" })).toHaveLength(3);
  });
  it("uno que cruza la medianoche se reparte", () => {
    const start = new Date(2027, 0, 5, 22).toISOString();
    expect(shape({ start, end: new Date(2027, 0, 6, 1).toISOString() })).toEqual([
      ["2027-01-05", 1320, 120], ["2027-01-06", 0, 60],
    ]);
    expect(shape({ start, end: new Date(2027, 0, 6, 0).toISOString() })).toEqual([["2027-01-05", 1320, 120]]);
    expect(shape({ start, end: new Date(2027, 0, 8, 1).toISOString() })).toEqual([
      ["2027-01-05", 1320, 120], ["2027-01-06", null, 1440], ["2027-01-07", null, 1440], ["2027-01-08", 0, 60],
    ]);
  });
  it("solo muestra los días pedidos y calendarios conocidos", () => {
    expect(shape({ allDay: true, start: "2026-12-20", end: "2027-02-20" }, "2027-01-05", "2027-01-07")).toHaveLength(3);
    expect(shape({ calendarId: "otro" })).toEqual([]);
  });
  it("uno sin duración sigue siendo visible", () => {
    const at = new Date(2027, 0, 5, 23, 59).toISOString();
    expect(shape({ start: at, end: at })).toEqual([["2027-01-05", 1425, 15]]);
  });
});
