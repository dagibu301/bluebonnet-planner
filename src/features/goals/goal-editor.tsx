"use client";

import { Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/application/use-i18n";
import { Button, ColorPicker, Dialog, Field, IconButton, newId, Segmented } from "@/components/ui";
import type { Color, DateKey, Goal, Habit } from "@/domain/entities";
import { countStep } from "@/domain/goals";

type Kind = Goal["measure"]["kind"];

export function GoalEditor({
  goal,
  habits,
  today,
  onSave,
  onDelete,
  onClose,
}: {
  goal?: Goal;
  habits: readonly Habit[];
  today: DateKey;
  onSave: (goal: Goal) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const measure = goal?.measure;
  const count = measure?.kind === "count" ? measure : null;
  const [title, setTitle] = useState(goal?.title ?? "");
  const [why, setWhy] = useState(goal?.why ?? "");
  const [color, setColor] = useState<Color>(goal?.color ?? "indigo");
  const [due, setDue] = useState(goal?.due ?? "");
  const [kind, setKind] = useState<Kind>(measure?.kind ?? "steps");
  const [steps, setSteps] = useState(
    measure?.kind === "steps" && measure.steps.length
      ? measure.steps
      : [{ id: newId(), title: "", done: false }],
  );
  const [target, setTarget] = useState(count ? String(count.target) : "");
  const [unit, setUnit] = useState(count?.unit ?? "");
  const [source, setSource] = useState(
    count?.source.type === "habit" ? count.source.habitId : (count?.source.type ?? "manual"),
  );
  const [current, setCurrent] = useState(count?.source.type === "manual" ? String(count.source.current) : "0");
  const [amount, setAmount] = useState(count?.source.type === "manual" ? String(count.source.step ?? "") : "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    const next: Goal["measure"] =
      kind === "steps"
        ? { kind, steps: steps.map((s) => ({ ...s, title: s.title.trim() })).filter((s) => s.title) }
        : {
            kind,
            target: Math.max(0.01, Number(target) || 1),
            unit: unit.trim(),
            source:
              source === "manual"
                ? {
                    type: "manual",
                    current: Math.max(0, Number(current) || 0),
                    step: Number(amount) > 0 ? Number(amount) : null,
                  }
                : source === "books"
                  ? { type: "books" }
                  : { type: "habit", habitId: source },
          };
    onSave({
      id: goal?.id ?? newId(),
      title: title.trim(),
      why: why.trim(),
      color,
      due: due || null,
      createdOn: goal?.createdOn ?? today,
      measure: next,
    });
    onClose();
  };

  return (
    <Dialog title={goal ? t.goals.editTitle : t.goals.add} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <Field label={t.goals.goal}>
          <input className="field" required autoFocus={!goal} maxLength={120} placeholder={t.goals.goalHint} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label={t.goals.why}>
          <input className="field" maxLength={200} value={why} onChange={(e) => setWhy(e.target.value)} />
        </Field>
        <Field label={t.goals.when}>
          <input className="field" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </Field>
        <Segmented
          label={t.goals.measure}
          value={kind}
          onChange={setKind}
          options={[
            { value: "steps", label: t.goals.bySteps },
            { value: "count", label: t.goals.byNumber },
          ]}
        />
        {kind === "steps" ? (
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-sm font-semibold">{t.goals.stepsTitle}</legend>
            {steps.map((step, i) => (
              <div key={step.id} className="flex gap-1">
                <input
                  className="field"
                  aria-label={t.goals.step(i + 1)}
                  maxLength={140}
                  value={step.title}
                  onChange={(e) =>
                    setSteps(steps.map((s) => (s.id === step.id ? { ...s, title: e.target.value } : s)))
                  }
                />
                <IconButton label={t.goals.removeStep(i + 1)} onClick={() => setSteps(steps.filter((s) => s.id !== step.id))}>
                  <X size={18} />
                </IconButton>
              </div>
            ))}
            <Button className="justify-self-start" onClick={() => setSteps([...steps, { id: newId(), title: "", done: false }])}>
              <Plus size={18} aria-hidden /> {t.goals.addStep}
            </Button>
          </fieldset>
        ) : (
          <>
            <Field label={t.goals.source}>
              <select className="field" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="manual">{t.goals.manual}</option>
                <option value="books">{t.goals.books}</option>
                {habits
                  .filter((h) => !h.archived || h.id === source)
                  .map((habit) => (
                    <option key={habit.id} value={habit.id}>
                      {t.goals.habit(habit.name)}
                    </option>
                  ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.goals.target}>
                <input className="field" type="number" inputMode="decimal" min={0} step="any" required value={target} onChange={(e) => setTarget(e.target.value)} />
              </Field>
              <Field label={t.goals.unit}>
                <input
                  className="field"
                  maxLength={20}
                  placeholder={source === "books"
                      ? t.goals.unitBooks
                      : source === "manual"
                        ? t.goals.unitManual
                        : t.goals.unitHabit}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </Field>
              {source === "manual" && (
                <>
                  <Field label={t.goals.current}>
                    <input className="field" type="number" inputMode="decimal" min={0} step="any" value={current} onChange={(e) => setCurrent(e.target.value)} />
                  </Field>
                  <Field label={t.goals.amount}>
                    <input
                      className="field"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      placeholder={String(countStep(Number(target) || 1))}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </Field>
                </>
              )}
            </div>
          </>
        )}
        <ColorPicker value={color} onChange={setColor} />
        <div className="flex flex-wrap justify-end gap-2">
          {onDelete && (
            <Button tone="danger" data-track="delete_goal" className="mr-auto" onClick={() => { onDelete(); onClose(); }}>
              {t.common.remove}
            </Button>
          )}
          <Button onClick={onClose}>{t.common.cancel}</Button>
          <Button type="submit" tone="primary">{goal ? t.common.save : t.goals.create}</Button>
        </div>
      </form>
    </Dialog>
  );
}
