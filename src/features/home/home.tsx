"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { useBooksData, useNotesData, useSettings } from "@/application/planner-provider";
import { useExternalEntries } from "@/application/external-calendar";
import { useCalendar } from "@/application/use-calendar";
import { useHabits } from "@/application/use-habits";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { COLOR_VALUES } from "@/components/colors";
import { useToast } from "@/components/toaster";
import { Button, cx, Empty, Meter, Segmented } from "@/components/ui";
import { moveBookmark } from "@/domain/books";
import { byTime } from "@/domain/calendar";
import { partOfDay, toDateKey } from "@/domain/dates";
import { countsToday, inBloom, isDue } from "@/domain/habits";
import type { CalendarEntry } from "@/domain/repeat";
import { ReadingCard } from "@/features/books/reading-card";
import { ExternalEventDialog } from "@/features/calendar/external-event";
import { ItemEditor, newItem } from "@/features/calendar/item-editor";
import { useGoals } from "@/features/goals/goals-page";
import { HabitEditor } from "@/features/habits/habit-editor";
import { HabitPacket } from "@/features/habits/habit-packet";
import { newNote } from "@/features/notes/notes-page";
import { todaysGarden } from "@/features/scene/garden";
import { SceneSwitch } from "@/features/scene/shell";
import { Garden } from "./garden";
import { Welcome } from "./welcome";

export function Home() {
  const { t, f } = useI18n();
  const now = useNow();
  const today = toDateKey(now);
  const [settings] = useSettings();
  const habits = useHabits();
  const [planting, setPlanting] = useState(false);

  const due = habits.active.filter((h) => isDue(h, today));
  const { weekStart } = settings;
  // Descansar de un hábito semanal no resta: solo cuentan los que hoy hacen falta.
  const counted = due.filter((h) => countsToday(h, habits.index, today, weekStart));
  const done = counted.filter((h) => inBloom(h, habits.index, today, weekStart)).length;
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
        <Garden habits={todaysGarden(habits.active, today)} index={habits.index} today={today} weekStart={weekStart} onCount={habits.setCount} />
      </section>

      <section aria-label={t.home.habits} className="relative mt-5">
        {due.length > 0 ? (
          // Con 4 a 6 hábitos las columnas llenan el ancho y cada tarjeta queda bajo su planta.
          <div
            className={cx(
              "grid gap-3 sm:gap-4",
              due.length > 3 && due.length < 7
                ? "sm:grid-cols-[repeat(auto-fit,minmax(178px,1fr))]"
                : "sm:grid-cols-[repeat(auto-fill,minmax(178px,1fr))]",
            )}
          >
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
                <Button tone="primary" onClick={() => setPlanting(true)}>
                  <Plus size={18} aria-hidden /> {t.habits.plant}
                </Button>
              }
            >
              {habits.active.length > 0 ? t.home.noneTodayText : t.home.firstText}
            </Empty>
          </div>
        )}
      </section>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-[7fr_5fr]">
        <Agenda today={today} nowMinutes={now.getHours() * 60 + now.getMinutes()} />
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
      {!settings.onboarded && <Welcome today={today} />}
    </>
  );
}

function Heading({ children, href, link }: { children: ReactNode; href: string; link: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-2xl">{children}</h2>
      <Link href={href} className="rounded-md py-2 font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-current">
        {link}
      </Link>
    </div>
  );
}

function Agenda({ today, nowMinutes }: { today: string; nowMinutes: number }) {
  const { t, f } = useI18n();
  const calendar = useCalendar();
  const [editing, setEditing] = useState<{ item: CalendarEntry; isNew: boolean } | null>(null);
  const items = [...calendar.between(today, today), ...useExternalEntries(today, today)].sort(byTime);
  return (
    <section className="min-w-0">
      <Heading href="/calendar" link={t.home.seeCalendar}>
        {t.common.today}
      </Heading>
      <div className="card divide-y divide-line px-4">
        {items.length === 0 && <p className="py-5 text-soft">{t.home.nothing}</p>}
        {items.map((item) => {
          const past = item.start !== null && item.start + item.duration <= nowMinutes;
          return (
            <div key={item.id} className="flex items-center gap-3 py-1.5">
              {item.external ? (
                <span className="size-5 shrink-0" title={t.google.from(item.external.calendar.name)} />
              ) : (
                <input
                  type="checkbox"
                  aria-label={t.home.done(item.title)}
                  checked={item.done}
                  onChange={() => calendar.setDone(item, !item.done)}
                  className="size-5 shrink-0 accent-(--accent)"
                />
              )}
              <button
                type="button"
                onClick={() => setEditing({ item, isNew: false })}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left"
              >
                <span className={cx("w-[5.6rem] shrink-0", past && "text-soft")}>
                  {item.start === null ? t.home.allDay : f.time(item.start)}
                </span>
                <span className="h-6 w-1.5 shrink-0 rounded-full" style={{ background: item.external?.calendar.color ?? COLOR_VALUES[item.color] }} />
                <span className={cx("min-w-0 font-semibold break-words", item.done && "text-soft line-through")}>
                  {item.title || t.google.busy}
                  {item.external && <span className="block text-sm font-normal text-soft">{t.google.from(item.external.calendar.name)}</span>}
                </span>
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() =>
            setEditing({
              item: newItem({ date: today, start: Math.min(23 * 60, Math.ceil((nowMinutes + 1) / 60) * 60) }),
              isNew: true,
            })
          }
          className="flex min-h-13 w-full items-center gap-3 font-semibold text-soft hover:text-ink"
        >
          <Plus size={20} aria-hidden /> {t.home.addToday}
        </button>
      </div>
      {editing &&
        (editing.item.external ? (
          <ExternalEventDialog entry={editing.item} onClose={() => setEditing(null)} />
        ) : (
          <ItemEditor {...editing} today={today} onClose={() => setEditing(null)} />
        ))}
    </section>
  );
}

function Reading({ today }: { today: string }) {
  const { t } = useI18n();
  const books = useBooksData();
  const book = books.items.find((b) => b.status === "leyendo");
  return (
    <section className="min-w-0">
      <Heading href="/books" link={t.home.seeBooks}>
        {t.home.reading}
      </Heading>
      {book ? (
        <ReadingCard
          key={book.id}
          book={book}
          onMove={(page) => books.update(book.id, (b) => moveBookmark(b, page, today))}
        />
      ) : (
        <p className="text-soft">{t.home.noBook}</p>
      )}
    </section>
  );
}

function GoalsPeek() {
  const { t, f } = useI18n();
  const { active } = useGoals();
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
              <div className="mb-1.5 flex items-baseline justify-between gap-4">
                <span className="min-w-0 font-semibold break-words">{goal.title}</span>
                <span className="shrink-0 text-sm text-soft">
                  {t.common.of(f.number(progress.current), f.number(progress.target))}
                </span>
              </div>
              <Meter value={progress.ratio} label={t.common.progress(goal.title)} />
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
  const toast = useToast();
  const [kind, setKind] = useState<"nota" | "pendiente">("pendiente");
  const [text, setText] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    if (kind === "nota") {
      notes.save(newNote({ body: value }));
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
              { value: "pendiente", label: t.home.task },
              { value: "nota", label: t.home.note },
            ]}
          />
          <Button type="submit" tone="primary" disabled={!text.trim()}>
            {t.common.save}
          </Button>
        </div>
      </form>
    </section>
  );
}
