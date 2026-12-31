"use client";

import { ChevronDown, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useExternalEntries } from "@/application/external-calendar";
import { useSettings } from "@/application/planner-provider";
import { useCalendar } from "@/application/use-calendar";
import { useI18n } from "@/application/use-i18n";
import { useMedia } from "@/application/use-media";
import { COLOR_VALUES } from "@/components/colors";
import { cx, IconButton } from "@/components/ui";
import { byTime } from "@/domain/calendar";
import { joinEntries } from "@/domain/external-calendar";
import type { CalendarEntry } from "@/domain/repeat";
import { mostUseful } from "@/domain/today";
import { ExternalEventDialog } from "@/features/calendar/external-event";
import { ItemEditor, newItem } from "@/features/calendar/item-editor";
import { Heading } from "./heading";

interface Props {
  today: string;
  nowMinutes: number;
}

/** How long a checked task stays in its place, in milliseconds. */
const HOLD = 4000;

const colorOf = (item: CalendarEntry) => item.external?.calendar.color ?? COLOR_VALUES[item.color];

function useToday({ today, nowMinutes }: Props) {
  const calendar = useCalendar();
  const [editing, setEditing] = useState<{ item: CalendarEntry; isNew: boolean } | null>(null);
  const items = joinEntries(calendar.between(today, today), useExternalEntries(today, today)).sort(byTime);
  const close = () => setEditing(null);
  return {
    items,
    toggle: (item: CalendarEntry) => calendar.setDone(item, !item.done),
    open: (item: CalendarEntry) => setEditing({ item, isNew: false }),
    add: () =>
      setEditing({
        item: newItem({ date: today, start: Math.min(23 * 60, Math.ceil((nowMinutes + 1) / 60) * 60) }),
        isNew: true,
      }),
    dialog:
      editing &&
      (editing.item.external ? (
        <ExternalEventDialog entry={editing.item} onClose={close} />
      ) : (
        <ItemEditor {...editing} today={today} onClose={close} />
      )),
  };
}

/** The day's most useful tasks, over the scenery. It folds down to a single row and stays that way. */
export function TodayPanel(props: Props) {
  const { t, f } = useI18n();
  const { items, toggle, open, add, dialog } = useToday(props);
  const [settings, change] = useSettings();
  const roomy = useMedia("(min-width: 40rem)");
  const listId = useId();

  // A task just checked keeps its place for a moment, in case it was a slip.
  const [held, setHeld] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const check = (item: CalendarEntry) => {
    toggle(item);
    if (item.done) return;
    setHeld((ids) => [...ids, item.id]);
    timers.current.push(setTimeout(() => setHeld((ids) => ids.filter((id) => id !== item.id)), HOLD));
  };
  const byId = new Map(items.map((item) => [item.id, item]));
  const rows = mostUseful(
    items.map((item) => (held.includes(item.id) ? { ...item, done: false } : item)),
    props.nowMinutes,
  ).flatMap(({ id }) => byId.get(id) ?? []);
  const tasks = items.filter((item) => !item.external);
  const summary =
    tasks.length > 0
      ? t.home.tasks(tasks.filter((item) => item.done).length, tasks.length)
      : items.length > 0
        ? t.home.events(items.length)
        : t.home.free;
  // Until the person folds or opens it, it is open wherever it fits beside the scenery.
  const expanded = rows.length > 0 && (settings.todayOpen ?? roomy);
  const title = (
    <>
      <span className="font-display text-xl">{t.common.today}</span>
      <span className="text-[15px] font-semibold text-soft tabular-nums">{summary}</span>
    </>
  );

  return (
    <section
      aria-label={t.home.glance}
      className={cx("today-panel relative z-10 mt-4 text-ink short:mt-3", expanded ? "w-full sm:w-[380px]" : "w-[272px]")}
    >
      <div className="flex items-center">
        {rows.length > 0 ? (
          <button
            type="button"
            data-track={expanded ? "today_fold" : "today_open"}
            aria-expanded={expanded}
            aria-controls={listId}
            title={expanded ? t.home.fold : t.home.unfold}
            onClick={() => change({ todayOpen: !expanded })}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-2xl pr-3 pl-4 text-left"
          >
            {title}
            <ChevronDown size={20} aria-hidden className={cx("ml-auto shrink-0 text-soft transition-transform duration-200", expanded && "rotate-180")} />
          </button>
        ) : (
          <>
            <p className="flex min-h-11 flex-1 items-center gap-3 pl-4">{title}</p>
            <IconButton label={t.home.addToday} data-track="add_task_today" onClick={add}>
              <Plus size={20} />
            </IconButton>
          </>
        )}
      </div>
      <div id={listId} inert={!expanded} className="fold" data-open={expanded}>
        <div className="min-h-0 overflow-hidden">
          <ul className="px-4">
            {rows.slice(0, 3).map((item, i) => (
              <li key={item.id} className={cx("flex items-center gap-2.5 border-t border-line", i === 2 && "low:hidden", i === 1 && "lowest:hidden")}>
                {item.external ? (
                  <span className="size-5 shrink-0" title={t.google.from(item.external.calendar.name)} />
                ) : (
                  <input
                    type="checkbox"
                    aria-label={t.home.done(item.title)}
                    checked={item.done}
                    onChange={() => check(item)}
                    className="size-5 shrink-0 accent-(--accent)"
                  />
                )}
                <button type="button" onClick={() => open(item)} className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left">
                  <span className="h-5 w-1.5 shrink-0 rounded-full" style={{ background: colorOf(item) }} />
                  <span title={item.title} className={cx("min-w-0 flex-1 truncate font-semibold", item.done && "text-soft line-through")}>
                    {item.title || t.google.busy}
                  </span>
                  <span className="shrink-0 text-sm text-soft">{item.start === null ? t.home.allDay : f.time(item.start)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mx-4 flex items-center justify-between border-t border-line text-[15px] font-semibold text-soft low:hidden">
            <button type="button" data-track="add_task_today" onClick={add} className="flex min-h-10 items-center gap-1.5 rounded-lg hover:text-ink">
              <Plus size={17} aria-hidden /> {t.home.addTask}
            </button>
            {rows.length > 3 && (
              <a href="#today" data-track="today_see_all" className="rounded-lg py-2 underline decoration-line decoration-2 underline-offset-4 hover:text-ink">
                {t.home.seeAll(items.length)}
              </a>
            )}
          </div>
        </div>
      </div>
      {dialog}
    </section>
  );
}

/** Everything planned for today, in order. */
export function Agenda(props: Props) {
  const { t, f } = useI18n();
  const { items, toggle, open, add, dialog } = useToday(props);
  return (
    <section id="today" className="min-w-0 scroll-mt-6">
      <Heading href="/calendar" link={t.home.seeCalendar}>
        {t.common.today}
      </Heading>
      <div className="card divide-y divide-line px-4">
        {items.length === 0 && <p className="py-5 text-soft">{t.home.nothing}</p>}
        {items.map((item) => {
          const past = item.start !== null && item.start + item.duration <= props.nowMinutes;
          return (
            <div key={item.id} className="flex items-center gap-3 py-1.5">
              {item.external ? (
                <span className="size-5 shrink-0" title={t.google.from(item.external.calendar.name)} />
              ) : (
                <input
                  type="checkbox"
                  aria-label={t.home.done(item.title)}
                  checked={item.done}
                  onChange={() => toggle(item)}
                  className="size-5 shrink-0 accent-(--accent)"
                />
              )}
              <button type="button" onClick={() => open(item)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left">
                <span className={cx("w-[5.6rem] shrink-0", past && "text-soft")}>
                  {item.start === null ? t.home.allDay : f.time(item.start)}
                </span>
                <span className="h-6 w-1.5 shrink-0 rounded-full" style={{ background: colorOf(item) }} />
                <span className={cx("min-w-0 font-semibold break-words", item.done && "text-soft line-through")}>
                  {item.title || t.google.busy}
                  {item.external && <span className="block text-sm font-normal text-soft">{t.google.from(item.external.calendar.name)}</span>}
                </span>
              </button>
            </div>
          );
        })}
        <button type="button" data-track="add_task_today" onClick={add} className="flex min-h-13 w-full items-center gap-3 font-semibold text-soft hover:text-ink">
          <Plus size={20} aria-hidden /> {t.home.addToday}
        </button>
      </div>
      {dialog}
    </section>
  );
}
