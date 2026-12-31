"use client";

import { CalendarDays, Plus } from "lucide-react";
import { useI18n } from "@/application/use-i18n";
import { COLOR_VALUES } from "@/components/colors";
import { Button, cx, Dialog } from "@/components/ui";
import type { DateKey } from "@/domain/entities";
import type { CalendarEntry } from "@/domain/repeat";
import { SourceMarks } from "./marks";

/** Everything on one day, without leaving the month. What is opened from here comes back here. */
export function DayEventsDialog({
  day,
  items,
  onOpen,
  onToggle,
  onAdd,
  onDayView,
  onClose,
}: {
  day: DateKey;
  items: CalendarEntry[];
  onOpen: (item: CalendarEntry) => void;
  onToggle: (item: CalendarEntry) => void;
  onAdd: () => void;
  onDayView: () => void;
  onClose: () => void;
}) {
  const { t, f } = useI18n();
  return (
    <Dialog title={f.longDate(day)} onClose={onClose}>
      {items.length === 0 && <p className="py-3 text-soft">{t.home.nothing}</p>}
      <ul className="-mt-1 divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-1">
            {item.external ? (
              <span className="size-5 shrink-0" />
            ) : (
              <input
                type="checkbox"
                aria-label={t.home.done(item.title)}
                checked={item.done}
                onChange={() => onToggle(item)}
                className="size-5 shrink-0 accent-(--accent)"
              />
            )}
            <button type="button" onClick={() => onOpen(item)} className="flex min-h-13 min-w-0 flex-1 items-center gap-3 rounded-lg text-left">
              <span
                className="h-9 w-1.5 shrink-0 rounded-full"
                style={{ background: item.external?.calendar.color ?? COLOR_VALUES[item.color] }}
              />
              <span className="min-w-0 flex-1">
                <span className={cx("block font-semibold break-words", item.done && "text-soft line-through")}>
                  {item.title || t.google.busy}
                </span>
                <span className="block text-sm text-soft">
                  {item.start === null ? t.calendar.allDay : t.calendar.range(f.time(item.start), f.time(item.start + item.duration))}
                  {item.external && <span className="block break-words">{t.google.from(item.external.calendar.name)}</span>}
                </span>
              </span>
              <SourceMarks item={item} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button className="mr-auto" data-track="calendar_day_from_more" onClick={onDayView}>
          <CalendarDays size={18} aria-hidden /> {t.calendar.dayView}
        </Button>
        <Button tone="primary" data-track="add_task_from_more" onClick={onAdd}>
          <Plus size={18} aria-hidden /> {t.calendar.add}
        </Button>
      </div>
    </Dialog>
  );
}
