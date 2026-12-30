import type { LogIndex } from "@/domain/habits";
import { inBloom, isDue } from "@/domain/habits";
import type { DateKey, Habit, Species } from "@/domain/entities";

/** How many plants fit in the home page garden. */
export const GARDEN_SIZE = 12;

export const todaysGarden = (habits: Habit[], today: DateKey) =>
  habits.filter((h) => isDue(h, today)).slice(0, GARDEN_SIZE);

export interface Bloom {
  species: Species;
  /** Where the wave of flowers starts: the plant's position in the garden, from 0 to 1. */
  from: number;
  open: boolean;
}

/** Each species has its part of the field. It blooms when any of its habits is done. */
export function bloomsFor(garden: Habit[], index: LogIndex, today: DateKey, weekStart: 0 | 1): Bloom[] {
  const blooms = new Map<Species, Bloom>();
  garden.forEach((habit, i) => {
    const open = inBloom(habit, index, today, weekStart);
    const known = blooms.get(habit.species);
    if (!known || (open && !known.open)) {
      blooms.set(habit.species, { species: habit.species, from: (i + 0.5) / garden.length, open });
    }
  });
  return [...blooms.values()];
}
