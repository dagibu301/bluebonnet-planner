"use client";

import { Plus } from "lucide-react";
import { useState, type CSSProperties, type FormEvent } from "react";
import { useAnalytics } from "@/application/analytics";
import { useNotesData, useSettings } from "@/application/planner-provider";
import { useBooks } from "@/application/use-books";
import { useCalendar } from "@/application/use-calendar";
import { useHabits } from "@/application/use-habits";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { useToast } from "@/components/toaster";
import { Button, Empty, Segmented } from "@/components/ui";
import { partOfDay, toDateKey } from "@/domain/dates";
import type { Goal } from "@/domain/entities";
import { countsToday, inBloom, isDue } from "@/domain/habits";
import { ReadingCard } from "@/features/books/reading-card";
import { newItem } from "@/features/calendar/item-editor";
import { GoalLine } from "@/features/goals/goal-line";
import { useGoals } from "@/features/goals/goals-page";
import { HabitEditor } from "@/features/habits/habit-editor";
import { HabitPacket } from "@/features/habits/habit-packet";
import { newNote } from "@/features/notes/notes-page";
import { todaysGarden } from "@/features/scene/garden";
import { SceneSwitch } from "@/features/scene/shell";
import { Garden } from "./garden";
import { Heading } from "./heading";
import { Agenda, TodayPanel } from "./today";

const columnsFor = (habits: number) => (habits <= 5 ? Math.max(3, habits) : habits === 6 ? 3 : habits <= 8 ? 4 : 5);

export function Home() {
  const { t, f } = useI18n();
  const now = useNow();
  const today = toDateKey(now);
  const [settings] = useSettings();
  const habits = useHabits();
  const [planting, setPlanting] = useState(false);

  const due = habits.active.filter((h) => isDue(h, today));
  const { weekStart } = settings;
  // Resting from a weekly habit doesn't count against you: only the ones needed today count.
  const counted = due.filter((h) => countsToday(h, habits.index, today, weekStart));
  const done = counted.filter((h) => inBloom(h, habits.index, today, weekStart)).length;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const greeting = t.greeting[partOfDay(now.getHours())];

  return (
    <>
      <section className="relative flex h-(--hero) flex-col pt-24 short:pt-20 text-(--sky-ink)">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="sky-text font-display text-[clamp(2.4rem,6vw,4.25rem)] short:text-[clamp(2.4rem,4.4vw,3.5rem)] leading-[1.02] text-balance break-words">
              {greeting}
              {settings.name && `, ${settings.name}`}
            </h1>
            <p className="sky-text mt-3 text-lg short:mt-2 font-semibold">
              <span className="block first-letter:uppercase sm:mr-5 sm:inline-block">{f.longDate(today)}</span>{" "}
              {counted.length > 0 && t.home.bloom(done, counted.length)}
            </p>
          </div>
          <SceneSwitch />
        </div>
        <TodayPanel today={today} nowMinutes={nowMinutes} />
        <Garden habits={todaysGarden(habits.active, today)} index={habits.index} today={today} weekStart={weekStart} onCount={habits.setCount} />
      </section>

      <section aria-label={t.home.habits} className="relative mt-5">
        {due.length > 0 ? (
          // Up to 5 habits share one row, so each card sits under its plant. More split into even rows.
          <div className="habit-grid" style={{ "--cols": columnsFor(due.length) } as CSSProperties}>
            {due.map((habit) => (
              <HabitPacket
                key={habit.id}
                habit={habit}
                index={habits.index}
                today={today}
                weekStart={settings.weekStart}
                onCount={(count) => habits.setCount(habit, today, count)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface">
            <Empty
              title={habits.active.length > 0 ? t.home.noneToday : t.home.first}
              action={
                <Button tone="primary" data-track="add_habit" onClick={() => setPlanting(true)}>
                  <Plus size={18} aria-hidden /> {t.habits.plant}
                </Button>
              }
            >
              {habits.active.length > 0 ? t.home.noneTodayText : t.home.firstText}
            </Empty>
          </div>
        )}
      </section>

      <div className="mt-9 grid gap-x-12 gap-y-12 short:mt-7 lg:grid-cols-[7fr_5fr]">
        <Agenda today={today} nowMinutes={nowMinutes} />
        <Reading today={today} />
        <GoalsPeek />
        <Capture />
      </div>

      {planting && (
        <HabitEditor
          today={today}
          weekStart={settings.weekStart}
          order={Math.max(-1, ...habits.all.map((h) => h.order)) + 1}
          onSave={habits.save}
          onClose={() => setPlanting(false)}
        />
      )}
    </>
  );
}

function Reading({ today }: { today: string }) {
  const { t } = useI18n();
  const books = useBooks();
  const book = books.items.find((b) => b.status === "reading");
  return (
    <section className="min-w-0">
      <Heading href="/books" link={t.home.seeBooks}>
        {t.home.reading}
      </Heading>
      {book ? (
        <ReadingCard
          key={book.id}
          book={book}
          onMove={(page) => books.move(book, page, today)}
        />
      ) : (
        <p className="text-soft">{t.home.noBook}</p>
      )}
    </section>
  );
}

function GoalsPeek() {
  const { t } = useI18n();
  const { active, update, restore, progressOf } = useGoals();
  const toast = useToast();
  // A finished step or goal leaves this list, so it can be brought back from here.
  const apply = (goal: Goal, change: (goal: Goal) => Goal) => {
    const next = change(goal);
    update(goal.id, change);
    const undo = { label: t.common.undo, run: () => restore(goal) };
    if (progressOf(next).ratio >= 1) toast(t.goals.reached(goal.title), undo);
    else if (next.measure.kind === "steps") toast(t.goals.stepDone, undo);
  };
  return (
    <section className="min-w-0">
      <Heading href="/goals" link={t.home.seeGoals}>
        {t.nav.goals}
      </Heading>
      {active.length === 0 ? (
        <p className="text-soft">{t.home.noGoals}</p>
      ) : (
        <ul className="grid gap-5">
          {active.slice(0, 3).map(({ goal, progress }) => (
            <li key={goal.id}>
              <GoalLine goal={goal} progress={progress} onChange={(change) => apply(goal, change)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Capture() {
  const { t } = useI18n();
  const calendar = useCalendar();
  const notes = useNotesData();
  const { track } = useAnalytics();
  const toast = useToast();
  const [kind, setKind] = useState<"nota" | "unread">("unread");
  const [text, setText] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    if (kind === "nota") {
      notes.save(newNote({ body: value }));
      track("item_created", { item: "note" });
      toast(t.home.savedNote);
    } else {
      calendar.save(newItem({ title: value.replace(/\s+/g, " ").slice(0, 140) }));
      toast(t.home.savedTask);
    }
    setText("");
  };
  return (
    <section className="min-w-0">
      <h2 className="mb-4 py-1 font-display text-2xl">{t.home.capture}</h2>
      <form onSubmit={submit} className="grid gap-3">
        <textarea
          className="field min-h-24"
          aria-label={t.home.captureLabel}
          placeholder={kind === "nota" ? t.home.noteHint : t.home.taskHint}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit(e);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Segmented
            label={t.home.saveAs}
            className="flex-1"
            value={kind}
            onChange={setKind}
            options={[
              { value: "unread", label: t.home.task },
              { value: "nota", label: t.home.note },
            ]}
          />
          <Button type="submit" tone="primary" data-track="quick_capture" disabled={!text.trim()}>
            {t.common.save}
          </Button>
        </div>
      </form>
    </section>
  );
}
