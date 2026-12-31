"use client";

import { ChevronLeft, ChevronRight, GripVertical, Plus } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useSettings } from "@/application/planner-provider";
import { useAnalytics } from "@/application/analytics";
import { useExternalEntries } from "@/application/external-calendar";
import { useCalendar } from "@/application/use-calendar";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { COLOR_VALUES } from "@/components/colors";
import { useToast } from "@/components/toaster";
import { Button, cx, IconButton, Segmented } from "@/components/ui";
import { addDays, addMonths, monthGrid, toDateKey, weekOf } from "@/domain/dates";
import { byTime } from "@/domain/calendar";
import type { CalendarView, DateKey } from "@/domain/entities";
import { joinEntries } from "@/domain/external-calendar";
import type { CalendarEntry } from "@/domain/repeat";
import { PageHeader } from "@/features/scene/shell";
import { DayEventsDialog } from "./day-events";
import { ExternalEventDialog } from "./external-event";
import { GoogleSync } from "./google-sync";
import { ItemEditor, newItem } from "./item-editor";
import { MonthGrid } from "./month-grid";
import { TimeGrid } from "./time-grid";
import { useItemDrag } from "./use-item-drag";

export function CalendarPage() {
  const { t, f } = useI18n();
  const calendar = useCalendar();
  const [settings, changeSettings] = useSettings();
  const toast = useToast();
  const now = useNow();
  const today = toDateKey(now);
  // The chosen view is remembered. Opening a day from the month is just a peek and doesn't change it.
  const [peek, setPeek] = useState<CalendarView | null>(null);
  const view = peek ?? settings.calendarView;
  const { track } = useAnalytics();
  const setView = (calendarView: CalendarView) => {
    track("button_click", { button: `calendar_${calendarView}_view` });
    setPeek(null);
    changeSettings({ calendarView });
  };
  const [cursor, setCursor] = useState<DateKey>(today);
  const [editing, setEditing] = useState<{ item: CalendarEntry; isNew: boolean } | null>(null);
  const [listed, setListed] = useState<DateKey | null>(null);
  const [quick, setQuick] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  // Moving a repeating one changes only that day; the toast offers to extend it to the later ones.
  const change = (entry: CalendarEntry) => {
    const undo = calendar.save(entry);
    if (entry.series && entry.date !== null) {
      toast(t.calendar.movedOne, {
        label: t.calendar.moveLater,
        run: () => {
          undo();
          calendar.save(entry, "later");
        },
      });
    }
  };
  const dragging = useItemDrag(scroller, change);
  const { drag, begin, click } = dragging;

  const week = weekOf(cursor, settings.weekStart);
  const move = (step: 1 | -1) =>
    setCursor(view === "month" ? addMonths(cursor, step) : addDays(cursor, view === "week" ? 7 * step : step));
  const days = view === "month" ? monthGrid(cursor, settings.weekStart) : view === "week" ? week : [cursor];
  const { unscheduled } = calendar;
  const external = useExternalEntries(days[0], days[days.length - 1]);
  const title =
    view === "month"
      ? f.date(cursor, { month: "long", year: "numeric" })
      : view === "week"
        ? t.habits.range(f.shortDate(week[0]), f.shortDate(week[6]))
        : f.longDate(cursor);

  const create = (date: DateKey | null, start: number | null) =>
    setEditing({ item: newItem({ date, start }), isNew: true });
  const views = {
    days,
    items: joinEntries(calendar.between(days[0], days[days.length - 1]), external),
    today,
    dragging,
    onOpen: (item: CalendarEntry) => setEditing({ item, isNew: false }),
    onCreate: create,
    onPickDay: (day: DateKey) => {
      setCursor(day);
      setPeek("day");
    },
  };

  const addQuick = (event: FormEvent) => {
    event.preventDefault();
    if (!quick.trim()) return;
    calendar.save(newItem({ title: quick.trim() }));
    setQuick("");
  };

  return (
    <>
      <PageHeader title={t.nav.calendar}>
        <Button tone="primary" data-track="add_task" onClick={() => create(view === "day" ? cursor : today, 9 * 60)}>
          <Plus size={18} aria-hidden /> {t.calendar.add}
        </Button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-3">
        <h2 className="w-full font-display text-2xl first-letter:uppercase sm:mr-auto sm:w-auto">{title}</h2>
        <Button data-track="calendar_today" onClick={() => setCursor(today)}>{t.common.today}</Button>
        <IconButton label={t.common.previous} data-track="calendar_previous" onClick={() => move(-1)}>
          <ChevronLeft size={20} />
        </IconButton>
        <IconButton label={t.common.next} data-track="calendar_next" onClick={() => move(1)}>
          <ChevronRight size={20} />
        </IconButton>
        <Segmented
          label={t.calendar.view}
          className="max-sm:w-full"
          value={view}
          onChange={setView}
          options={[
            { value: "day", label: t.calendar.day },
            { value: "week", label: t.calendar.week },
            { value: "month", label: t.calendar.month },
          ]}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className={cx("min-w-0", view !== "month" && "max-lg:order-2")}>
          {view === "month" ? (
            <MonthGrid {...views} month={cursor.slice(0, 7)} onSeeAll={setListed} />
          ) : (
            <TimeGrid
              {...views}
              onChange={change}
              nowMinutes={now.getHours() * 60 + now.getMinutes()}
              scroller={scroller}
            />
          )}
        </div>

        <div className="grid content-start gap-3">
          <aside
            data-drop="tray"
            className={cx(
              "rounded-2xl border-2 border-dashed border-line p-4 lg:min-h-60",
              drag?.over === "tray" && "border-accent bg-surface",
            )}
          >
            <h2 className="font-display text-xl">{t.calendar.unscheduled}</h2>
            <p className="mb-3 text-sm text-soft">{t.calendar.unscheduledText}</p>
            <form onSubmit={addQuick} className="mb-3 flex gap-2">
              <input
                className="field"
                aria-label={t.calendar.unscheduledLabel}
                placeholder={t.calendar.unscheduledHint}
                maxLength={140}
                value={quick}
                onChange={(e) => setQuick(e.target.value)}
              />
              <Button type="submit" data-track="add_unscheduled_task" className="px-3" aria-label={t.common.add}>
                <Plus size={18} />
              </Button>
            </form>
            <ul className="grid gap-2">
              {unscheduled.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onPointerDown={(e) => begin(e, item, "move")}
                    onClick={click(() => setEditing({ item, isNew: false }))}
                    className={cx(
                      "flex min-h-11 w-full cursor-grab touch-manipulation items-center gap-1.5 rounded-xl border border-line bg-surface py-2 pr-3 pl-2 text-left font-semibold select-none",
                      drag?.item.id === item.id && "opacity-40",
                    )}
                  >
                    <GripVertical size={16} className="shrink-0 text-soft" aria-hidden />
                    <span className="mr-0.5 size-3 shrink-0 rounded-[4px]" style={{ background: COLOR_VALUES[item.color] }} />
                    <span className="min-w-0 break-words">{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <GoogleSync />
        </div>
      </div>

      {drag && drag.mode === "move" && drag.over !== "grid" && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 max-w-56 -rotate-2 truncate rounded-lg px-3 py-2 text-sm font-semibold text-white shadow-xl"
          style={{ left: drag.x + 10, top: drag.y + 8, background: COLOR_VALUES[drag.item.color] }}
        >
          {drag.item.title}
        </div>
      )}

      {/* Before the editor, so that one opens on top. */}
      {listed && (
        <DayEventsDialog
          day={listed}
          items={views.items.filter((item) => item.date === listed).sort(byTime)}
          onOpen={views.onOpen}
          onToggle={(item) => calendar.setDone(item, !item.done)}
          onAdd={() => create(listed, 9 * 60)}
          onDayView={() => {
            setListed(null);
            views.onPickDay(listed);
          }}
          onClose={() => setListed(null)}
        />
      )}

      {editing &&
        (editing.item.external ? (
          <ExternalEventDialog entry={editing.item} onClose={() => setEditing(null)} />
        ) : (
          <ItemEditor {...editing} today={today} onClose={() => setEditing(null)} />
        ))}
    </>
  );
}
