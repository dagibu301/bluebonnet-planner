import { describe, expect, it } from "vitest";
import { moveBookmark, setBookStatus } from "./books";
import { clampStart, placeDay, type ScheduledItem } from "./calendar";
import { addDays, addMonths, monthGrid, startOfWeek, weekOf } from "./dates";
import { goalSchema, type Book, type Goal, type Habit, type HabitLog } from "./entities";
import { addToGoal, countStep, goalProgress, stepFor, toggleGoalStep } from "./goals";
import { countsToday, growth, inBloom, indexLogs, logId, streak } from "./habits";

const habit = (patch: Partial<Habit> = {}): Habit => ({
  id: "h",
  name: "Read",
  species: "bluebonnet",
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

describe("dates", () => {
  it("crosses daylight saving and year changes", () => {
    expect(addDays("2026-03-07", 1)).toBe("2026-03-08");
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("respects the start of the week", () => {
    expect(startOfWeek("2026-12-29", 1)).toBe("2026-12-28");
    expect(startOfWeek("2026-12-27", 1)).toBe("2026-12-21");
    expect(startOfWeek("2026-12-27", 0)).toBe("2026-12-27");
    expect(weekOf("2026-12-29", 1)).toHaveLength(7);
  });
  it("doesn't skip February when adding a month", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
  });
  it("the grid covers the whole month", () => {
    const grid = monthGrid("2027-02-10", 1);
    expect(grid.length % 7).toBe(0);
    expect(grid[0]).toBe("2027-02-01");
    expect(grid.at(-1)).toBe("2027-02-28");
  });
});

describe("streaks", () => {
  const today = "2026-12-29"; // Tuesday
  it("today still pending doesn't break it", () => {
    expect(streak(habit(), indexLogs(logs(["2026-12-28", "2026-12-27"])), today, 1)).toBe(2);
  });
  it("counts today once it is done", () => {
    expect(streak(habit(), indexLogs(logs([today, "2026-12-28"])), today, 1)).toBe(2);
  });
  it("a missed day ends it", () => {
    expect(streak(habit(), indexLogs(logs([today, "2026-12-27"])), today, 1)).toBe(1);
  });
  it("skips days when it isn't due", () => {
    const h = habit({ days: [1, 3, 5] });
    expect(streak(h, indexLogs(logs(["2026-12-28", "2026-12-25"])), today, 1)).toBe(2);
  });
  it("partial progress doesn't count", () => {
    expect(streak(habit({ target: 8 }), indexLogs(logs(["2026-12-28"], 5)), today, 1)).toBe(0);
  });
});

describe("books", () => {
  const book: Book = {
    id: "b", title: "X", author: "", pages: 200, page: 20, status: "reading",
    color: "indigo", notes: "", finishedOn: null, addedOn: "2026-01-01",
  };
  it("reaching the last page finishes it", () => {
    expect(moveBookmark(book, 999, "2026-12-29")).toMatchObject({
      page: 200, status: "finished", finishedOn: "2026-12-29",
    });
  });
  it("rereading starts from zero", () => {
    const done = moveBookmark(book, 200, "2026-12-29");
    expect(setBookStatus(done, "reading", "2026-12-30")).toMatchObject({ page: 0, finishedOn: null });
  });
});

describe("goals", () => {
  const goal = (measure: Goal["measure"]): Goal => ({
    id: "g", title: "Goal", why: "", color: "indigo", due: null, createdOn: "2026-12-01", measure,
  });
  const none = { habits: [], habitLogs: [], books: [] };
  it("no steps means 0, not an error", () => {
    expect(goalProgress(goal({ kind: "steps", steps: [] }), none).ratio).toBe(0);
  });
  it("counts a habit only since the goal was created", () => {
    const measure = {
      kind: "count" as const, target: 10, unit: "",
      source: { type: "habit" as const, habitId: "h" },
    };
    const habitLogs = logs(["2026-11-30", "2026-12-01", "2026-12-02"]);
    expect(goalProgress(goal(measure), { ...none, habits: [habit()], habitLogs }).current).toBe(2);
  });
  it("adds and subtracts only what is kept by hand, never below zero", () => {
    const byHand = goal({ kind: "count", target: 200, unit: "km", source: { type: "manual", current: 10, step: null } });
    expect(goalProgress(addToGoal(byHand, 10), none).current).toBe(20);
    expect(goalProgress(addToGoal(byHand, -30), none).current).toBe(0);
    expect(goalProgress(addToGoal(addToGoal(byHand, 0.1), 0.2), none).current).toBe(10.3);
    const byBooks = goal({ kind: "count", target: 12, unit: "", source: { type: "books" } });
    expect(addToGoal(byBooks, 1)).toBe(byBooks);
  });
  it("adds the amount chosen for the goal, or one that fits its size", () => {
    const run = (step: number | null) =>
      goal({ kind: "count", target: 200, unit: "mi", source: { type: "manual", current: 0, step } });
    expect([run(null), run(3.5)].map(stepFor)).toEqual([10, 3.5]);
    expect(stepFor(addToGoal(run(3.5), 3.5))).toBe(3.5);
  });
  it("reads goals saved before the amount could be chosen", () => {
    const source = { type: "manual", current: 10 };
    const saved = { ...goal({ kind: "steps", steps: [] }), measure: { kind: "count", target: 200, unit: "mi", source } };
    expect(goalSchema.parse(saved).measure).toMatchObject({ source: { current: 10, step: null } });
  });
  it("marks one step and leaves the others", () => {
    const steps = ["a", "b"].map((id) => ({ id, title: id, done: false }));
    const marked = toggleGoalStep(goal({ kind: "steps", steps }), "b");
    expect(marked.measure).toMatchObject({ steps: [{ done: false }, { done: true }] });
  });
});

describe("calendar", () => {
  const item = (id: string, start: number, duration: number): ScheduledItem => ({
    id, title: id, date: "2026-12-29", start, duration, color: "river", done: false, notes: "", repeat: null,
  });
  it("splits overlapping blocks", () => {
    const placed = placeDay([item("a", 540, 60), item("b", 570, 60), item("c", 630, 30)]);
    const by = Object.fromEntries(placed.map((p) => [p.item.id, [p.lane, p.lanes]]));
    expect(by).toEqual({ a: [0, 2], b: [1, 2], c: [0, 1] });
  });
  it("doesn't let a block run past the day", () => {
    expect(clampStart(1430, 60)).toBe(1380);
    expect(clampStart(-20, 60)).toBe(0);
  });
});

describe("countStep", () => {
  it("grows with the size of the goal", () => {
    expect([1, 24, 200, 6000].map(countStep)).toEqual([1, 1, 10, 100]);
  });
});

describe("weekly habits", () => {
  const today = "2026-12-29"; // Tuesday; the week runs from the 28th to the 3rd
  const gym = habit({ perWeek: 3 });
  it("the streak counts completed weeks, whatever the day", () => {
    const done = ["2026-12-22", "2026-12-24", "2026-12-26", "2026-12-14", "2026-12-15", "2026-12-20", "2026-12-07"];
    expect(streak(gym, indexLogs(logs(done)), today, 1)).toBe(2);
  });
  it("the current week adds up once done and doesn't break it before", () => {
    const last = ["2026-12-21", "2026-12-22", "2026-12-23"];
    expect(streak(gym, indexLogs(logs([...last, today])), today, 1)).toBe(1);
    expect(streak(gym, indexLogs(logs([...last, "2026-12-28", today, "2026-12-30"])), "2026-12-30", 1)).toBe(2);
  });
  it("respects the day the week starts", () => {
    const done = logs(["2026-12-20", "2026-12-21", "2026-12-22"]); // Sunday, Monday and Tuesday
    expect(streak(gym, indexLogs(done), today, 0)).toBe(1);
    expect(streak(gym, indexLogs(done), today, 1)).toBe(0);
  });
  it("grows with the week and stays in bloom once complete", () => {
    expect(growth(gym, indexLogs(logs(["2026-12-28"])), today, 1)).toBeCloseTo(1 / 3);
    const full = indexLogs(logs(["2026-12-28", "2026-12-29", "2026-12-30"]));
    expect(inBloom(gym, full, "2027-01-02", 1)).toBe(true);
    expect(inBloom(gym, full, "2027-01-04", 1)).toBe(false);
  });
  it("resting doesn't count against you, unless today is needed to make it", () => {
    const none = indexLogs([]);
    expect(countsToday(gym, none, today, 1)).toBe(false);
    expect(countsToday(gym, none, "2027-01-01", 1)).toBe(true); // Friday, Saturday and Sunday are left
  });
});
