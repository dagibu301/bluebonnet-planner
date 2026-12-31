"use client";

import { useState, type FormEvent } from "react";
import { useI18n } from "@/application/use-i18n";
import { DayPicker } from "@/components/day-picker";
import { Button, Dialog, Field, newId, Segmented } from "@/components/ui";
import { SPECIES, type DateKey, type Habit } from "@/domain/entities";
import { Plant } from "@/features/scene/plant";

const ALL = [0, 1, 2, 3, 4, 5, 6];

interface Props {
  habit?: Habit;
  today: DateKey;
  weekStart: 0 | 1;
  /** Position and flower for a new one. */
  order: number;
  onSave: (habit: Habit) => void;
  onArchive?: () => void;
  onClose: () => void;
}

export function HabitEditor({ habit, today, weekStart, order, onSave, onArchive, onClose }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<Habit>(
    () =>
      habit ?? {
        id: newId(),
        name: "",
        species: SPECIES[order % SPECIES.length],
        target: 1,
        unit: "",
        days: ALL,
        perWeek: null,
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
      days: draft.days.length && draft.perWeek === null ? [...draft.days].sort() : ALL,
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
          <div className="grid grid-cols-3 gap-2.5">
            {SPECIES.map((species) => (
              <label
                key={species}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-line bg-sunken px-2 pt-3 pb-3 text-center text-sm leading-tight has-checked:border-accent has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="flower"
                  className="sr-only"
                  checked={draft.species === species}
                  onChange={() => set({ species })}
                />
                <Plant species={species} progress={1} className="h-18" />
                {t.species[species]}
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
        <div className="grid gap-3">
          <div>
            <p aria-hidden className="mb-1.5 text-sm font-semibold">
              {t.habits.often}
            </p>
            <Segmented
              label={t.habits.often}
              value={draft.perWeek === null ? "fixed" : "flexible"}
              onChange={(kind) => set({ perWeek: kind === "fixed" ? null : 3 })}
              options={[
                { value: "fixed", label: t.habits.fixedDays },
                { value: "flexible", label: t.habits.flexible },
              ]}
            />
          </div>
          {draft.perWeek === null ? (
            <DayPicker label={t.habits.days} value={draft.days} weekStart={weekStart} onChange={(days) => set({ days })} />
          ) : (
            <div>
              <p aria-hidden className="mb-1.5 text-sm font-semibold">
                {t.habits.perWeek}
              </p>
              <Segmented
                label={t.habits.perWeek}
                value={draft.perWeek}
                onChange={(perWeek) => set({ perWeek })}
                options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }))}
              />
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {onArchive && (
            <Button
              data-track="archive_habit"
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
