import type { LogIndex } from "@/domain/habits";
import { inBloom, isDue } from "@/domain/habits";
import type { DateKey, Habit, Species } from "@/domain/entities";

/** Cuántas plantas caben en el jardín del inicio. */
export const GARDEN_SIZE = 12;

export const todaysGarden = (habits: Habit[], today: DateKey) =>
  habits.filter((h) => isDue(h, today)).slice(0, GARDEN_SIZE);

export interface Bloom {
  species: Species;
  /** De dónde sale la ola de flores: posición de la planta en el jardín, de 0 a 1. */
  from: number;
  open: boolean;
}

/** Cada especie tiene su parte del campo. Florece cuando se cumple alguno de sus hábitos. */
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
