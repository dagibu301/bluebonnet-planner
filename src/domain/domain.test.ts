import { describe, expect, it } from "vitest";
import { moveBookmark, setBookStatus } from "./books";
import { clampStart, placeDay, type ScheduledItem } from "./calendar";
import { addDays, addMonths, monthGrid, startOfWeek, weekOf } from "./dates";
import type { Book, Goal, Habit, HabitLog } from "./entities";
import { countStep, goalProgress } from "./goals";
import { countsToday, growth, inBloom, indexLogs, logId, streak } from "./habits";

const habit = (patch: Partial<Habit> = {}): Habit => ({
  id: "h",
  name: "Leer",
  species: "lupino",
  target: 1,
  unit: "",
  days: [0, 1, 2, 3, 4, 5, 6],
  perWeek: null,
  archived: false,
  order: 0,
  createdOn: "2026-01-01",
  ...patch,
});
const logs = (dates: string[], count = 1): HabitLog[] =>
  dates.map((date) => ({ id: logId("h", date), habitId: "h", date, count }));

describe("fechas", () => {
  it("cruza cambios de horario y de año", () => {
    expect(addDays("2026-03-07", 1)).toBe("2026-03-08");
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("respeta el inicio de semana", () => {
    expect(startOfWeek("2026-12-29", 1)).toBe("2026-12-28");
    expect(startOfWeek("2026-12-27", 1)).toBe("2026-12-21");
    expect(startOfWeek("2026-12-27", 0)).toBe("2026-12-27");
    expect(weekOf("2026-12-29", 1)).toHaveLength(7);
  });
  it("no se salta febrero al sumar un mes", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
  });
  it("la cuadrícula cubre el mes completo", () => {
    const grid = monthGrid("2027-02-10", 1);
    expect(grid.length % 7).toBe(0);
    expect(grid[0]).toBe("2027-02-01");
    expect(grid.at(-1)).toBe("2027-02-28");
  });
});

describe("rachas", () => {
  const today = "2026-12-29"; // martes
  it("hoy pendiente no la rompe", () => {
    expect(streak(habit(), indexLogs(logs(["2026-12-28", "2026-12-27"])), today, 1)).toBe(2);
  });
  it("cuenta hoy cuando se cumple", () => {
    expect(streak(habit(), indexLogs(logs([today, "2026-12-28"])), today, 1)).toBe(2);
  });
  it("se corta con un día perdido", () => {
    expect(streak(habit(), indexLogs(logs([today, "2026-12-27"])), today, 1)).toBe(1);
  });
  it("salta los días que no tocan", () => {
    const h = habit({ days: [1, 3, 5] });
    expect(streak(h, indexLogs(logs(["2026-12-28", "2026-12-25"])), today, 1)).toBe(2);
  });
  it("un avance parcial no cuenta", () => {
    expect(streak(habit({ target: 8 }), indexLogs(logs(["2026-12-28"], 5)), today, 1)).toBe(0);
  });
});

describe("libros", () => {
  const book: Book = {
    id: "b", title: "X", author: "", pages: 200, page: 20, status: "leyendo",
    color: "indigo", notes: "", finishedOn: null, addedOn: "2026-01-01",
  };
  it("llegar a la última página lo termina", () => {
    expect(moveBookmark(book, 999, "2026-12-29")).toMatchObject({
      page: 200, status: "terminado", finishedOn: "2026-12-29",
    });
  });
  it("releer empieza de cero", () => {
    const done = moveBookmark(book, 200, "2026-12-29");
    expect(setBookStatus(done, "leyendo", "2026-12-30")).toMatchObject({ page: 0, finishedOn: null });
  });
});

describe("metas", () => {
  const goal = (measure: Goal["measure"]): Goal => ({
    id: "g", title: "Meta", why: "", color: "indigo", due: null, createdOn: "2026-12-01", measure,
  });
  const none = { habits: [], habitLogs: [], books: [] };
  it("sin pasos es 0, no un error", () => {
    expect(goalProgress(goal({ kind: "steps", steps: [] }), none).ratio).toBe(0);
  });
  it("cuenta un hábito solo desde que se creó la meta", () => {
    const measure = {
      kind: "count" as const, target: 10, unit: "",
      source: { type: "habit" as const, habitId: "h" },
    };
    const habitLogs = logs(["2026-11-30", "2026-12-01", "2026-12-02"]);
    expect(goalProgress(goal(measure), { ...none, habits: [habit()], habitLogs }).current).toBe(2);
  });
});

describe("calendario", () => {
  const item = (id: string, start: number, duration: number): ScheduledItem => ({
    id, title: id, date: "2026-12-29", start, duration, color: "rio", done: false, notes: "", repeat: null,
  });
  it("reparte los bloques que se cruzan", () => {
    const placed = placeDay([item("a", 540, 60), item("b", 570, 60), item("c", 630, 30)]);
    const by = Object.fromEntries(placed.map((p) => [p.item.id, [p.lane, p.lanes]]));
    expect(by).toEqual({ a: [0, 2], b: [1, 2], c: [0, 1] });
  });
  it("no deja que un bloque se salga del día", () => {
    expect(clampStart(1430, 60)).toBe(1380);
    expect(clampStart(-20, 60)).toBe(0);
  });
});

describe("countStep", () => {
  it("crece con el tamaño de la meta", () => {
    expect([1, 24, 200, 6000].map(countStep)).toEqual([1, 1, 10, 100]);
  });
});

describe("hábitos por semana", () => {
  const today = "2026-12-29"; // martes; la semana va del 28 al 3
  const gym = habit({ perWeek: 3 });
  it("la racha cuenta semanas cumplidas, sin importar el día", () => {
    const done = ["2026-12-22", "2026-12-24", "2026-12-26", "2026-12-14", "2026-12-15", "2026-12-20", "2026-12-07"];
    expect(streak(gym, indexLogs(logs(done)), today, 1)).toBe(2);
  });
  it("la semana en curso suma cuando se cumple y no rompe antes", () => {
    const last = ["2026-12-21", "2026-12-22", "2026-12-23"];
    expect(streak(gym, indexLogs(logs([...last, today])), today, 1)).toBe(1);
    expect(streak(gym, indexLogs(logs([...last, "2026-12-28", today, "2026-12-30"])), "2026-12-30", 1)).toBe(2);
  });
  it("respeta el día en que empieza la semana", () => {
    const done = logs(["2026-12-20", "2026-12-21", "2026-12-22"]); // domingo, lunes y martes
    expect(streak(gym, indexLogs(done), today, 0)).toBe(1);
    expect(streak(gym, indexLogs(done), today, 1)).toBe(0);
  });
  it("crece con la semana y sigue en flor al completarla", () => {
    expect(growth(gym, indexLogs(logs(["2026-12-28"])), today, 1)).toBeCloseTo(1 / 3);
    const full = indexLogs(logs(["2026-12-28", "2026-12-29", "2026-12-30"]));
    expect(inBloom(gym, full, "2027-01-02", 1)).toBe(true);
    expect(inBloom(gym, full, "2027-01-04", 1)).toBe(false);
  });
  it("descansar no resta, salvo que hoy sea necesario para llegar", () => {
    const none = indexLogs([]);
    expect(countsToday(gym, none, today, 1)).toBe(false);
    expect(countsToday(gym, none, "2027-01-01", 1)).toBe(true); // quedan viernes, sábado y domingo
  });
});
