"use client";

import { useState, type CSSProperties } from "react";
import { useI18n } from "@/application/use-i18n";
import { cx } from "@/components/ui";
import type { DateKey, Habit } from "@/domain/entities";
import { countOn, growth, type LogIndex } from "@/domain/habits";
import { Plant, SPECIES_INFO } from "@/features/scene/plant";

interface GardenProps {
  habits: Habit[];
  index: LogIndex;
  today: DateKey;
  weekStart: 0 | 1;
  onCount: (habit: Habit, date: DateKey, count: number) => void;
}

/** The home page garden: one plant per habit due today. Tapping it adds one. */
export function Garden({ habits, index, today, weekStart, onCount }: GardenProps) {
  const { t } = useI18n();
  return (
    <ul className="garden absolute inset-x-0 bottom-7 flex items-end justify-around" aria-label={t.home.garden}>
      {habits.map((habit, i) => (
        <GardenPlant
          key={habit.id}
          habit={habit}
          count={countOn(index, habit.id, today)}
          grown={growth(habit, index, today, weekStart)}
          className={cx(i > 5 && "max-sm:hidden", i % 2 === 1 && "mb-4")}
          onCount={(count) => onCount(habit, today, count)}
        />
      ))}
    </ul>
  );
}

/** Direction, height and spin of each petal. Fixed, so they don't change on re-render. */
const PETALS: [number, number, number][] = [
  [-74, -96, -140], [-52, -148, 90], [-30, -112, -60], [-14, -176, 160], [6, -132, -110], [24, -168, 70],
  [40, -104, -150], [58, -142, 120], [78, -88, -80], [-90, -52, 100], [92, -46, -130], [0, -90, 50],
];

function GardenPlant({ habit, count, grown, className, onCount }: {
  habit: Habit;
  count: number;
  /** From 0 to 1; 1 is in bloom. */
  grown: number;
  className?: string;
  onCount: (count: number) => void;
}) {
  const { t } = useI18n();
  const done = count >= habit.target;
  const single = habit.target === 1;
  const open = grown >= 1;
  // Petals only fly when the plant blooms while the page is open, not on load.
  const [wasOpen, setWasOpen] = useState(open);
  const [burst, setBurst] = useState(0);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setBurst(burst + 1);
  }
  return (
    <li className={cx("relative flex min-w-0 flex-1 justify-center", className)}>
      <button
        type="button"
        aria-pressed={single ? done : undefined}
        aria-label={`${habit.name}: ${t.common.of(count, habit.target)}`}
        aria-disabled={done && !single}
        data-track="scenery_habit"
        onClick={() => {
          if (!done) onCount(count + 1);
          else if (single) onCount(0);
        }}
        className="garden-plant relative flex w-full max-w-44 min-w-0 items-end justify-center rounded-2xl"
      >
        <Plant species={habit.species} progress={grown} className="pointer-events-none h-(--plant) max-w-none shrink-0" />
        <span aria-hidden="true" className="plant-tag">
          {habit.name}
          {!single && <span className="text-soft tabular-nums">{t.common.of(count, habit.target)}</span>}
        </span>
      </button>
      {burst > 0 && open && (
        <span key={burst} aria-hidden="true" className="petals" style={{ color: SPECIES_INFO[habit.species].petal }}>
          {PETALS.map(([x, y, turn], i) => (
            <i key={i} style={{ "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn}deg`, "--wait": `${(i % 4) * 45}ms` } as CSSProperties} />
          ))}
        </span>
      )}
    </li>
  );
}
