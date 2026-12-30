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

/** How much one tap adds, based on the size of the goal: 1 for 24 books, 100 for 6000 dollars. */
export const countStep = (target: number) => 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, target) / 20)));
