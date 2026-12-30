"use client";

import { useMemo } from "react";
import type { DateKey, Habit } from "@/domain/entities";
import { activeHabits, countOn, indexLogs, logId } from "@/domain/habits";
import { useHabitLogsData, useHabitsData } from "./planner-provider";

export function useHabits() {
  const habits = useHabitsData();
  const logs = useHabitLogsData();
  const index = useMemo(() => indexLogs(logs.items), [logs.items]);
  const active = useMemo(() => activeHabits(habits.items), [habits.items]);

  const setCount = (habit: Habit, date: DateKey, count: number) => {
    const id = logId(habit.id, date);
    const next = Math.max(0, count);
    if (next === 0) logs.remove(id);
    else logs.save({ id, habitId: habit.id, date, count: next });
  };

  return {
    active,
    all: habits.items,
    logs: logs.items,
    index,
    save: habits.save,
    update: habits.update,
    setCount,
    /** Marca o desmarca el día completo. */
    toggle: (habit: Habit, date: DateKey) =>
      setCount(habit, date, countOn(index, habit.id, date) >= habit.target ? 0 : habit.target),
    removeForever: (habit: Habit) => {
      logs.items.filter((l) => l.habitId === habit.id).forEach((l) => logs.remove(l.id));
      habits.remove(habit.id);
    },
  };
}
