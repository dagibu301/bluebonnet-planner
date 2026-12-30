"use client";

import { useState, type CSSProperties } from "react";
import { useI18n } from "@/application/use-i18n";
import { cx } from "@/components/ui";
import type { DateKey, Habit } from "@/domain/entities";
import { countOn, type LogIndex } from "@/domain/habits";
import { Plant, SPECIES_INFO } from "@/features/scene/plant";

interface GardenProps {
  habits: Habit[];
  index: LogIndex;
  today: DateKey;
  onCount: (habit: Habit, date: DateKey, count: number) => void;
}

/** El jardín del inicio: una planta por hábito de hoy. Tocarla suma uno. */
export function Garden({ habits, index, today, onCount }: GardenProps) {
  const { t } = useI18n();
  return (
    <ul className="garden absolute inset-x-0 bottom-7 flex items-end justify-around" aria-label={t.home.garden}>
      {habits.map((habit, i) => (
        <GardenPlant
          key={habit.id}
          habit={habit}
          count={countOn(index, habit.id, today)}
          className={cx(i > 5 && "max-sm:hidden", i % 2 === 1 && "mb-4")}
          onCount={(count) => onCount(habit, today, count)}
        />
      ))}
    </ul>
  );
}

/** Dirección, altura y giro de cada pétalo. Fijos, para que no cambien al redibujar. */
const PETALS: [number, number, number][] = [
  [-74, -96, -140], [-52, -148, 90], [-30, -112, -60], [-14, -176, 160], [6, -132, -110], [24, -168, 70],
  [40, -104, -150], [58, -142, 120], [78, -88, -80], [-90, -52, 100], [92, -46, -130], [0, -90, 50],
];

function GardenPlant({ habit, count, className, onCount }: {
  habit: Habit;
  count: number;
  className?: string;
  onCount: (count: number) => void;
}) {
  const { t } = useI18n();
  const done = count >= habit.target;
  const single = habit.target === 1;
  // Los pétalos salen solo cuando el hábito se completa con la página abierta, no al cargarla.
  const [wasDone, setWasDone] = useState(done);
  const [burst, setBurst] = useState(0);
  if (done !== wasDone) {
    setWasDone(done);
    if (done) setBurst(burst + 1);
  }
  return (
    <li className={cx("relative flex min-w-0 flex-1 justify-center", className)}>
      <button
        type="button"
        aria-pressed={single ? done : undefined}
        aria-label={`${habit.name}: ${t.common.of(count, habit.target)}`}
        aria-disabled={done && !single}
        onClick={() => {
          if (!done) onCount(count + 1);
          else if (single) onCount(0);
        }}
        className="garden-plant relative flex w-full max-w-44 min-w-0 items-end justify-center rounded-2xl"
      >
        <Plant species={habit.species} progress={count / habit.target} className="pointer-events-none h-(--plant) max-w-none shrink-0" />
        <span aria-hidden="true" className="plant-tag">
          {habit.name}
          {!single && <span className="text-soft tabular-nums">{t.common.of(count, habit.target)}</span>}
        </span>
      </button>
      {burst > 0 && done && (
        <span key={burst} aria-hidden="true" className="petals" style={{ color: SPECIES_INFO[habit.species].petal }}>
          {PETALS.map(([x, y, turn], i) => (
            <i key={i} style={{ "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn}deg`, "--wait": `${(i % 4) * 45}ms` } as CSSProperties} />
          ))}
        </span>
      )}
    </li>
  );
}
