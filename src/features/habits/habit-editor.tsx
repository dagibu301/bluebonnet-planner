"use client";

import { useState, type FormEvent } from "react";
import { useI18n } from "@/application/use-i18n";
import { Button, cx, Dialog, Field, newId } from "@/components/ui";
import { addDays } from "@/domain/dates";
import { SPECIES, type DateKey, type Habit } from "@/domain/entities";
import { Plant } from "@/features/scene/plant";

/** Un domingo cualquiera: sirve para nombrar los días en cada idioma. */
const SUNDAY = "2026-01-04";
const ALL = [0, 1, 2, 3, 4, 5, 6];

interface Props {
  habit?: Habit;
  today: DateKey;
  weekStart: 0 | 1;
  /** Posición y flor para uno nuevo. */
  order: number;
  onSave: (habit: Habit) => void;
  onArchive?: () => void;
  onClose: () => void;
}

export function HabitEditor({ habit, today, weekStart, order, onSave, onArchive, onClose }: Props) {
  const { t, f } = useI18n();
  const [draft, setDraft] = useState<Habit>(
    () =>
      habit ?? {
        id: newId(),
        name: "",
        species: SPECIES[order % SPECIES.length],
        target: 1,
        unit: "",
        days: ALL,
        archived: false,
        order,
        createdOn: today,
      },
  );
  const [target, setTarget] = useState(String(draft.target));
  const set = (patch: Partial<Habit>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) return;
    onSave({
      ...draft,
      name,
      unit: draft.unit.trim(),
      target: Math.max(1, Math.round(Number(target)) || 1),
      days: draft.days.length ? [...draft.days].sort() : ALL,
    });
    onClose();
  };

  return (
    <Dialog title={habit ? t.habits.editTitle : t.habits.plant} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <Field label={t.habits.name}>
          <input
            className="field"
            required
            autoFocus
            maxLength={60}
            placeholder={t.habits.nameHint}
            value={draft.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t.habits.flower}</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {SPECIES.map((species) => (
              <label
                key={species}
                className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-line bg-sunken pt-2 text-center text-[13px] leading-tight has-checked:border-accent has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="flower"
                  className="sr-only"
                  checked={draft.species === species}
                  onChange={() => set({ species })}
                />
                <Plant species={species} progress={1} className="h-16" />
                <span className="px-1 py-1.5">{t.species[species]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t.habits.times}>
            <input
              className="field"
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </Field>
          <Field label={t.habits.unit}>
            <input
              className="field"
              maxLength={20}
              placeholder={t.habits.unitHint}
              value={draft.unit}
              onChange={(e) => set({ unit: e.target.value })}
            />
          </Field>
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t.habits.days}</legend>
          <div className="flex gap-1.5">
            {ALL.map((i) => (i + weekStart) % 7).map((day) => {
              const active = draft.days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  aria-label={f.date(addDays(SUNDAY, day), { weekday: "long" })}
                  onClick={() =>
                    set({ days: active ? draft.days.filter((d) => d !== day) : [...draft.days, day] })
                  }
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
        <div className="flex flex-wrap justify-end gap-2">
          {onArchive && (
            <Button
              className="mr-auto"
              onClick={() => {
                onArchive();
                onClose();
              }}
            >
              {t.habits.archive}
            </Button>
          )}
          <Button onClick={onClose}>{t.common.cancel}</Button>
          <Button type="submit" tone="primary">
            {habit ? t.common.save : t.habits.plantShort}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
