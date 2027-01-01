import type { Book, Goal, Habit, HabitLog } from "./entities";
import { completions } from "./habits";

export interface GoalContext {
  habits: readonly Habit[];
  habitLogs: readonly HabitLog[];
  books: readonly Book[];
}

export interface GoalProgress {
  current: number;
  target: number;
  ratio: number;
}

export function goalProgress(goal: Goal, context: GoalContext): GoalProgress {
  const { measure } = goal;
  let current: number;
  let target: number;
  if (measure.kind === "steps") {
    current = measure.steps.filter((s) => s.done).length;
    target = measure.steps.length;
  } else {
    const { source } = measure;
    target = measure.target;
    if (source.type === "manual") {
      current = source.current;
    } else if (source.type === "books") {
      current = context.books.filter(
        (b) => b.status === "finished" && b.finishedOn !== null && b.finishedOn >= goal.createdOn,
      ).length;
    } else {
      const habit = context.habits.find((h) => h.id === source.habitId);
      current = habit ? completions(habit, context.habitLogs, goal.createdOn) : 0;
    }
  }
  return { current, target, ratio: target > 0 ? Math.min(1, current / target) : 0 };
}

/** A sensible amount for one tap, based on the size of the goal: 1 for 24 books, 100 for 6000 dollars. */
export const countStep = (target: number) => 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, target) / 20)));

/** How much one tap adds: what was chosen for this goal, or a sensible amount. */
export function stepFor({ measure }: Goal): number {
  if (measure.kind !== "count") return 1;
  return (measure.source.type === "manual" && measure.source.step) || countStep(measure.target);
}

/** Adds to a number kept by hand, or subtracts from it. Never below zero. */
export function addToGoal(goal: Goal, amount: number): Goal {
  const { measure } = goal;
  if (measure.kind !== "count" || measure.source.type !== "manual") return goal;
  // Rounded, so that 0.1 + 0.2 isn't 0.30000000000000004.
  const current = Math.max(0, Math.round((measure.source.current + amount) * 100) / 100);
  return { ...goal, measure: { ...measure, source: { ...measure.source, current } } };
}

export function toggleGoalStep(goal: Goal, id: string): Goal {
  const { measure } = goal;
  if (measure.kind !== "steps") return goal;
  const steps = measure.steps.map((s) => (s.id === id ? { ...s, done: !s.done } : s));
  return { ...goal, measure: { ...measure, steps } };
}
