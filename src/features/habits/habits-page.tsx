"use client";

import { Check, ChevronLeft, ChevronRight, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { useSettings } from "@/application/planner-provider";
import { useHabits } from "@/application/use-habits";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { useToast } from "@/components/toaster";
import { Button, cx, Dialog, Empty, IconButton } from "@/components/ui";
import { addDays, startOfWeek, toDateKey, weekOf } from "@/domain/dates";
import type { Habit } from "@/domain/entities";
import { countOn, isDone, isDue, streak, weekProgress } from "@/domain/habits";
import { Plant, SPECIES_INFO } from "@/features/scene/plant";
import { PageHeader } from "@/features/scene/shell";
import { HabitEditor } from "./habit-editor";
import { consistency } from "./habit-packet";

const WEEKS = 26;

export function HabitsPage() {
  const { t, f } = useI18n();
  const habits = useHabits();
  const [settings] = useSettings();
  const toast = useToast();
  const today = toDateKey(useNow());
  const [offset, setOffset] = useState(0);
  const [editing, setEditing] = useState<Habit | "new" | null>(null);
  const [deleting, setDeleting] = useState<Habit | null>(null);

  const week = weekOf(addDays(today, offset * 7), settings.weekStart);
  const rows = habits.active.map((habit) => ({
    habit,
    streak: streak(habit, habits.index, today, settings.weekStart),
    week: weekProgress(habit, habits.index, week[0], settings.weekStart),
  }));
  const archived = habits.all.filter((h) => h.archived);
  const nextOrder = Math.max(-1, ...habits.all.map((h) => h.order)) + 1;
  const plant = (
    <Button tone="primary" data-track="add_habit" onClick={() => setEditing("new")}>
      <Plus size={18} aria-hidden /> {t.habits.plant}
    </Button>
  );

  return (
    <>
      <PageHeader title={t.nav.habits}>{habits.active.length > 0 && plant}</PageHeader>

      {habits.active.length === 0 ? (
        <Empty title={t.habits.empty} action={plant}>
          {t.habits.emptyText}
        </Empty>
      ) : (
        <section aria-label={t.calendar.week} className="card overflow-hidden">
          <div className="flex items-center gap-1 border-b border-line p-2 pl-5">
            <h2 className="mr-auto font-display text-xl">
              {offset === 0 ? t.habits.week : t.habits.range(f.shortDate(week[0]), f.shortDate(week[6]))}
            </h2>
            {offset !== 0 && <Button data-track="habits_today" onClick={() => setOffset(0)}>{t.common.today}</Button>}
            <IconButton label={t.habits.previousWeek} data-track="habits_previous_week" onClick={() => setOffset(offset - 1)}>
              <ChevronLeft size={20} />
            </IconButton>
            <IconButton label={t.habits.nextWeek} disabled={offset === 0} data-track="habits_next_week" onClick={() => setOffset(offset + 1)}>
              <ChevronRight size={20} />
            </IconButton>
          </div>
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse">
              <thead>
                <tr className="text-sm text-soft">
                  <th className="sticky left-0 bg-surface p-3 pl-5 text-left font-semibold">{t.habits.habit}</th>
                  {week.map((day) => (
                    <th key={day} className="w-14 p-2 font-semibold" aria-label={f.longDate(day)}>
                      {f.date(day, { weekday: "short" })}
                      <span
                        className={cx(
                          "mx-auto mt-0.5 grid size-7 place-items-center rounded-full",
                          day === today && "bg-accent text-on-accent",
                        )}
                      >
                        {Number(day.slice(8))}
                      </span>
                    </th>
                  ))}
                  <th className="p-3 font-semibold">{t.habits.streak}</th>
                  <th className="w-14">
                    <span className="sr-only">{t.habits.editColumn}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ habit, ...row }) => (
                  <tr key={habit.id} className="border-t border-line">
                    <th
                      scope="row"
                      className="sticky left-0 max-w-44 bg-surface py-2 pr-2 pl-4 text-left font-semibold sm:max-w-none"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="hidden size-10 shrink-0 items-start justify-center overflow-hidden rounded-full sm:flex"
                          style={{ background: `color-mix(in oklab, ${SPECIES_INFO[habit.species].color} 24%, var(--surface))` }}
                        >
                          <Plant species={habit.species} progress={1} className="mt-0.5 h-[74px] max-w-none shrink-0" />
                        </span>
                        <span>
                          {habit.name}
                          {row.week && (
                            <span className="block text-sm font-normal text-soft">
                              {offset === 0
                                ? t.habits.thisWeek(row.week.done, row.week.target)
                                : t.common.of(row.week.done, row.week.target)}
                            </span>
                          )}
                        </span>
                      </span>
                    </th>
                    {week.map((day) => {
                      const done = isDone(habit, habits.index, day);
                      const count = countOn(habits.index, habit.id, day);
                      const { color } = SPECIES_INFO[habit.species];
                      return (
                        <td key={day} className="p-1 text-center">
                          <button
                            type="button"
                            disabled={day > today}
                            aria-pressed={done}
                            data-track="table_habit"
                            aria-label={`${habit.name}, ${f.longDate(day)}`}
                            onClick={() => habits.toggle(habit, day)}
                            className={cx(
                              "mx-auto grid size-11 place-items-center rounded-xl text-sm font-semibold tabular-nums",
                              done ? "text-[#1c1430]" : "border border-line bg-sunken text-soft",
                              !done && !isDue(habit, day) && "border-dashed bg-transparent",
                            )}
                            style={done ? { background: color } : undefined}
                          >
                            {done ? <Check size={18} strokeWidth={3} aria-hidden /> : count || ""}
                          </button>
                        </td>
                      );
                    })}
                    <td className="p-3 text-center text-lg font-semibold tabular-nums">
                      {row.streak}
                      <span className="block text-xs leading-none font-normal text-soft">
                        {t.habits.streakUnit(row.streak, habit.perWeek !== null)}
                      </span>
                    </td>
                    <td className="pr-2">
                      <IconButton label={t.common.edit(habit.name)} data-track="edit_habit" onClick={() => setEditing(habit)}>
                        <Pencil size={17} />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {habits.active.length > 0 && <Consistency habits={habits} today={today} weekStart={settings.weekStart} />}

      {archived.length > 0 && (
        <details className="mt-8">
          <summary className="min-h-11 py-2 font-semibold">{t.habits.archived(archived.length)}</summary>
          <ul className="mt-2 grid gap-2">
            {archived.map((habit) => (
              <li key={habit.id} className="card flex flex-wrap items-center gap-2 p-2 pl-5">
                <span className="mr-auto font-semibold">{habit.name}</span>
                <Button data-track="unarchive_habit" onClick={() => habits.update(habit.id, (h) => ({ ...h, archived: false }))}>
                  {t.habits.restore}
                </Button>
                <Button tone="danger" onClick={() => setDeleting(habit)}>
                  {t.common.remove}
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}

      {editing && (
        <HabitEditor
          habit={editing === "new" ? undefined : editing}
          today={today}
          weekStart={settings.weekStart}
          order={nextOrder}
          onSave={habits.save}
          onArchive={
            editing === "new"
              ? undefined
              : () => {
                  const { id } = editing;
                  habits.update(id, (h) => ({ ...h, archived: true }));
                  toast(t.habits.archivedToast, {
                    label: t.common.undo,
                    run: () => habits.update(id, (h) => ({ ...h, archived: false })),
                  });
                }
          }
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <Dialog title={t.habits.deleteTitle(deleting.name)} onClose={() => setDeleting(null)}>
          <p className="mb-5">{t.habits.deleteText}</p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDeleting(null)}>{t.common.cancel}</Button>
            <Button
              tone="danger"
              data-track="delete_habit"
              onClick={() => {
                habits.removeForever(deleting);
                setDeleting(null);
              }}
            >
              {t.common.remove}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}

function Consistency({
  habits,
  today,
  weekStart,
}: {
  habits: ReturnType<typeof useHabits>;
  today: string;
  weekStart: 0 | 1;
}) {
  const { t, f } = useI18n();
  const end = addDays(startOfWeek(today, weekStart), 6);
  const days = consistency(habits.active, habits.index, end, WEEKS * 7);
  const past = days.filter((d) => d.date <= today && d.due > 0);
  const full = past.filter((d) => d.done === d.due).length;
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl">{t.habits.lastWeeks(WEEKS)}</h2>
      <p className="mb-4 text-soft">
        {t.habits.fullDays(full)}
      </p>
      <div className="scroll-thin overflow-x-auto pb-2" dir="rtl">
        <div
          dir="ltr"
          role="img"
          aria-label={`${t.habits.lastWeeks(WEEKS)}: ${t.habits.fullDays(full)}`}
          className="grid min-w-[640px] grid-flow-col grid-rows-7 gap-1"
        >
          {days.map(({ date, due, done }) => (
            <div
              key={date}
              title={date <= today ? t.habits.dayDetail(f.longDate(date), done, due) : undefined}
              className={cx("h-5 rounded-[5px] bg-line", date > today && "opacity-0", due === 0 && "opacity-45")}
              style={
                done > 0
                  ? { background: `color-mix(in oklab, var(--accent) ${25 + 75 * (done / due)}%, var(--surface))` }
                  : undefined
              }
            />
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex items-center justify-end gap-1 text-sm text-soft">
        <span className="mr-1.5">{t.habits.none}</span>
        <span className="h-4 w-5 rounded-[5px] bg-line" />
        {[0.25, 0.5, 0.75, 1].map((share) => (
          <span
            key={share}
            className="h-4 w-5 rounded-[5px]"
            style={{ background: `color-mix(in oklab, var(--accent) ${25 + 75 * share}%, var(--surface))` }}
          />
        ))}
        <span className="ml-1.5">{t.habits.everything}</span>
      </div>
    </section>
  );
}
