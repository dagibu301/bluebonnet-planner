"use client";

import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { useAnalytics } from "@/application/analytics";
import { useBooksData, useGoalsData } from "@/application/planner-provider";
import { useHabits } from "@/application/use-habits";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { COLOR_VALUES } from "@/components/colors";
import { useToast } from "@/components/toaster";
import { Button, cx, Empty, IconButton, Meter } from "@/components/ui";
import { toDateKey } from "@/domain/dates";
import type { DateKey, Goal } from "@/domain/entities";
import { countStep, goalProgress, type GoalProgress } from "@/domain/goals";
import { PageHeader } from "@/features/scene/shell";
import { GoalEditor } from "./goal-editor";

export function useGoals() {
  const goals = useGoalsData();
  const { track } = useAnalytics();
  const habits = useHabits();
  const { items: books } = useBooksData();
  const context = { habits: habits.all, habitLogs: habits.logs, books };
  const list = goals.items
    .map((goal) => ({ goal, progress: goalProgress(goal, context) }))
    .sort((a, b) => (a.goal.due ?? "9999").localeCompare(b.goal.due ?? "9999"));
  return {
    ...goals,
    save: (goal: Goal) => {
      if (!goals.items.some((g) => g.id === goal.id)) track("item_created", { item: "goal" });
      goals.save(goal);
    },
    /** Puts back one that was just deleted. */
    restore: goals.save,
    habits: habits.all,
    active: list.filter((g) => g.progress.ratio < 1),
    achieved: list.filter((g) => g.progress.ratio >= 1),
  };
}

export function GoalsPage() {
  const { t } = useI18n();
  const goals = useGoals();
  const toast = useToast();
  const today = toDateKey(useNow());
  const [editing, setEditing] = useState<Goal | "new" | null>(null);
  const add = (
    <Button tone="primary" data-track="add_goal" onClick={() => setEditing("new")}>
      <Plus size={18} aria-hidden /> {t.goals.add}
    </Button>
  );
  const card = ({ goal, progress }: { goal: Goal; progress: GoalProgress }) => (
    <GoalCard
      key={goal.id}
      goal={goal}
      progress={progress}
      today={today}
      onEdit={() => setEditing(goal)}
      onChange={(change) => goals.update(goal.id, change)}
    />
  );

  return (
    <>
      <PageHeader title={t.nav.goals}>{goals.items.length > 0 && add}</PageHeader>
      {goals.items.length === 0 ? (
        <Empty title={t.goals.empty} action={add}>
          {t.goals.emptyText}
        </Empty>
      ) : (
        <>
          <div className="gap-5 md:columns-2">{goals.active.map(card)}</div>
          {goals.active.length === 0 && <p className="text-soft">{t.goals.allDone}</p>}
          {goals.achieved.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 font-display text-2xl">{t.goals.achieved}</h2>
              <div className="gap-5 md:columns-2">{goals.achieved.map(card)}</div>
            </section>
          )}
        </>
      )}
      {editing && (
        <GoalEditor
          goal={editing === "new" ? undefined : editing}
          habits={goals.habits}
          today={today}
          onSave={goals.save}
          onDelete={
            editing === "new"
              ? undefined
              : () => {
                  goals.remove(editing.id);
                  toast(t.goals.deleted, { label: t.common.undo, run: () => goals.restore(editing) });
                }
          }
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function GoalCard({
  goal,
  progress,
  today,
  onEdit,
  onChange,
}: {
  goal: Goal;
  progress: GoalProgress;
  today: DateKey;
  onEdit: () => void;
  onChange: (change: (goal: Goal) => Goal) => void;
}) {
  const { t, f } = useI18n();
  const { measure } = goal;
  const color = COLOR_VALUES[goal.color];
  const step = measure.kind === "count" ? countStep(measure.target) : 1;
  const late = goal.due !== null && goal.due < today && progress.ratio < 1;

  const add = (amount: number) =>
    onChange((g) =>
      g.measure.kind === "count" && g.measure.source.type === "manual"
        ? {
            ...g,
            measure: {
              ...g.measure,
              source: { type: "manual", current: Math.max(0, g.measure.source.current + amount) },
            },
          }
        : g,
    );
  const toggleStep = (id: string) =>
    onChange((g) =>
      g.measure.kind === "steps"
        ? {
            ...g,
            measure: {
              ...g.measure,
              steps: g.measure.steps.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
            },
          }
        : g,
    );

  return (
    <article className="card mb-5 break-inside-avoid p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-2xl leading-tight break-words">{goal.title}</h3>
        <IconButton label={t.common.edit(goal.title)} data-track="edit_goal" onClick={onEdit} className="-mt-1.5 -mr-2">
          <Pencil size={17} />
        </IconButton>
      </div>
      {goal.why && <p className="mt-1 text-soft">{goal.why}</p>}
      <div className="mt-4 mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
        <p>
          <strong className="text-xl font-semibold tabular-nums">{f.number(progress.current)}</strong>{" "}
          {t.books.pageOf(f.number(progress.target))} {measure.kind === "steps" ? t.goals.steps : measure.unit}
        </p>
        {goal.due && (
          <p className={cx("text-sm", late ? "font-semibold" : "text-soft")}>
            {late ? t.goals.late(f.fullDate(goal.due)) : t.goals.due(f.fullDate(goal.due))}
          </p>
        )}
      </div>
      <Meter value={progress.ratio} label={t.common.progress(goal.title)} color={color} />

      {measure.kind === "steps" && measure.steps.length > 0 && (
        <ul className="mt-3">
          {measure.steps.map((step) => (
            <li key={step.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-(--accent)"
                  checked={step.done}
                  onChange={() => toggleStep(step.id)}
                />
                <span className={cx("min-w-0 break-words", step.done && "text-soft line-through")}>{step.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
      {measure.kind === "count" &&
        (measure.source.type === "manual" ? (
          <div className="mt-4 flex gap-2">
            <Button data-track="goal_subtract" onClick={() => add(-step)} disabled={progress.current === 0} aria-label={t.goals.subtract(f.number(step), goal.title)}>
              −{f.number(step)}
            </Button>
            {[step, step * 5].map((amount) => (
              <Button key={amount} data-track="goal_add" onClick={() => add(amount)} aria-label={t.goals.sum(f.number(amount), goal.title)}>
                +{f.number(amount)}
              </Button>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-soft">
            {measure.source.type === "books" ? t.goals.fromBooks : t.goals.fromHabit}
          </p>
        ))}
    </article>
  );
}
