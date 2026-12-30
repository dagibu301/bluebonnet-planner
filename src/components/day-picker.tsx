"use client";

import { useI18n } from "@/application/use-i18n";
import { addDays } from "@/domain/dates";
import { cx } from "./ui";

/** Un domingo cualquiera: sirve para nombrar los días en cada idioma. */
const SUNDAY = "2026-01-04";
const WEEK = [0, 1, 2, 3, 4, 5, 6];

/** Días de la semana: 0 = domingo … 6 = sábado. */
export function DayPicker({ label, value, weekStart, onChange }: {
  label: string;
  value: number[];
  weekStart: 0 | 1;
  onChange: (days: number[]) => void;
}) {
  const { f } = useI18n();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex gap-1.5">
        {WEEK.map((i) => (i + weekStart) % 7).map((day) => {
          const active = value.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              aria-label={f.date(addDays(SUNDAY, day), { weekday: "long" })}
              onClick={() => onChange(active ? value.filter((d) => d !== day) : [...value, day].sort())}
              className={cx(
                "h-11 min-w-0 flex-1 rounded-xl border border-line font-semibold",
                active ? "bg-accent text-on-accent" : "bg-sunken text-soft",
              )}
            >
              {f.date(addDays(SUNDAY, day), { weekday: "narrow" })}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
