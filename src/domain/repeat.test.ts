import { describe, expect, it } from "vitest";
import { calendarItemSchema, type CalendarItem, type Repeat } from "./entities";
import { changeEntry, entriesBetween, removeEntry, setDone, tidy, type Changes } from "./repeat";

const weekly = (patch: Partial<Repeat> = {}): Repeat => ({
  every: "week", interval: 1, days: [2], until: null, skip: [], done: [], ...patch,
});
const item = (patch: Partial<CalendarItem> = {}): CalendarItem => ({
  id: "s", title: "Clase", date: "2027-01-05", start: 1080, duration: 60, color: "rio",
  done: false, notes: "", repeat: weekly(), ...patch,
});
const dates = (items: CalendarItem[], from = "2027-01-01", to = "2027-01-31") =>
  entriesBetween(items, from, to).map((e) => e.date);
const entry = (series: CalendarItem, date: string) => {
  const found = entriesBetween([series], date, date)[0];
  if (!found) throw new Error(`No cae el ${date}`);
  return found;
};
const apply = (items: CalendarItem[], { save, remove }: Changes) => [
  ...items.filter((i) => !remove.includes(i.id) && !save.some((s) => s.id === i.id)),
  ...save,
];

describe("cuándo se repite", () => {
  it("cada martes, desde el primero", () => {
    expect(dates([item()])).toEqual(["2027-01-05", "2027-01-12", "2027-01-19", "2027-01-26"]);
    expect(dates([item()], "2026-12-01", "2026-12-31")).toEqual([]);
  });
  it("varios días y cada dos semanas", () => {
    expect(dates([item({ repeat: weekly({ days: [2, 4], interval: 2 }) })])).toEqual([
      "2027-01-05", "2027-01-07", "2027-01-19", "2027-01-21",
    ]);
  });
  it("cada tantos días, cruzando el cambio de horario", () => {
    const every3 = item({ date: "2027-03-12", repeat: weekly({ every: "day", interval: 3, days: [] }) });
    expect(dates([every3], "2027-03-12", "2027-03-21")).toEqual(["2027-03-12", "2027-03-15", "2027-03-18", "2027-03-21"]);
  });
  it("el 31 cae en el último día de los meses cortos", () => {
    const monthly = item({ date: "2027-01-31", repeat: weekly({ every: "month", days: [] }) });
    expect(dates([monthly], "2027-01-01", "2027-04-30")).toEqual(["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]);
  });
  it("cada año, con 29 de febrero", () => {
    const yearly = item({ date: "2028-02-29", repeat: weekly({ every: "year", days: [] }) });
    expect(dates([yearly], "2028-01-01", "2029-12-31")).toEqual(["2028-02-29", "2029-02-28"]);
  });
  it("termina el día indicado, incluido", () => {
    expect(dates([item({ repeat: weekly({ until: "2027-01-19" }) })])).toHaveLength(3);
  });
  it("si el primer día no cumple la regla, empieza en el siguiente que sí", () => {
    expect(tidy(item({ date: "2027-01-06" })).date).toBe("2027-01-12");
  });
});

describe("cambiar una repetición", () => {
  const series = item();
  it("marcar hecha solo afecta a ese día", () => {
    const [after] = setDone(series, "2027-01-12", true).save;
    expect(entriesBetween([after], "2027-01-01", "2027-01-31").map((e) => e.done)).toEqual([false, true, false, false]);
  });
  it("solo esta: se separa y el resto sigue", () => {
    const moved = { ...entry(series, "2027-01-12"), date: "2027-01-13", start: 600 };
    const after = apply([series], changeEntry(series, moved, "one", "n"));
    expect(dates(after).sort()).toEqual(["2027-01-05", "2027-01-13", "2027-01-19", "2027-01-26"]);
    expect(after.find((i) => i.repeat === null)).toMatchObject({ date: "2027-01-13", start: 600 });
    expect(after.some((i) => "series" in i)).toBe(false);
  });
  it("esta y las siguientes: cambia de día sin tocar lo anterior", () => {
    const done = setDone(series, "2027-01-05", true).save[0];
    const moved = { ...entry(done, "2027-01-19"), date: "2027-01-21" };
    const after = apply([done], changeEntry(done, moved, "later", "n"));
    expect(dates(after)).toEqual(["2027-01-05", "2027-01-12", "2027-01-21", "2027-01-28"]);
    expect(entry(after[0], "2027-01-05").done).toBe(true);
  });
  it("desde la primera, cambia toda la serie y no deja restos", () => {
    const edited = { ...entry(series, "2027-01-05"), title: "Inglés" };
    const after = apply([series], changeEntry(series, edited, "later", "n"));
    expect(after).toHaveLength(1);
    expect(after[0]).toMatchObject({ id: "n", title: "Inglés" });
  });
  it("conserva las que ya se habían quitado", () => {
    const skipped = removeEntry(series, "2027-01-26", "one").save[0];
    const edited = { ...entry(skipped, "2027-01-12"), start: 600 };
    expect(dates(apply([skipped], changeEntry(skipped, edited, "later", "n")))).toEqual(["2027-01-05", "2027-01-12", "2027-01-19"]);
  });
  it("puede dejar de repetirse desde un día", () => {
    const edited = { ...entry(series, "2027-01-19"), repeat: null };
    const after = apply([series], changeEntry(series, edited, "later", "n"));
    expect(dates(after)).toEqual(["2027-01-05", "2027-01-12", "2027-01-19"]);
    expect(dates(after, "2027-02-01", "2027-03-01")).toEqual([]);
  });
  it("borrar esta, las siguientes, o la última que queda", () => {
    expect(dates(apply([series], removeEntry(series, "2027-01-12", "one")))).toHaveLength(3);
    expect(dates(apply([series], removeEntry(series, "2027-01-12", "later")))).toEqual(["2027-01-05"]);
    expect(removeEntry(series, "2027-01-05", "later")).toEqual({ save: [], remove: ["s"] });
    const single = item({ repeat: weekly({ until: "2027-01-05" }) });
    expect(removeEntry(single, "2027-01-05", "one")).toEqual({ save: [], remove: ["s"] });
  });
});

it("las tareas guardadas antes siguen abriendo", () => {
  const old: Partial<CalendarItem> = item({ repeat: null });
  delete old.repeat;
  expect(calendarItemSchema.parse(old).repeat).toBeNull();
});
