"use client";

import { useI18n } from "@/application/use-i18n";
import { cx } from "@/components/ui";
import { byTime } from "@/domain/calendar";
import type { DateKey } from "@/domain/entities";
import { Chip, type CalendarViewProps } from "./time-grid";

const MAX = 3;

export function MonthGrid({
  days,
  items,
  today,
  month,
  dragging,
  onOpen,
  onCreate,
  onPickDay,
  onSeeAll,
}: Omit<CalendarViewProps, "onChange"> & { month: string; onSeeAll: (day: DateKey) => void }) {
  const { t, f } = useI18n();
  const { drag, begin, click } = dragging;
  const shown = drag ? [...items.filter((i) => i.id !== drag.item.id), drag.preview] : items;
  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-7 border-b border-line text-center text-sm font-semibold text-soft">
        {days.slice(0, 7).map((day) => (
          <span key={day} className="py-2.5">
            {f.date(day, { weekday: "short" })}
          </span>
        ))}
      </div>
      <div className="-mt-px -ml-px grid grid-cols-7">
        {days.map((day) => {
          const list = shown.filter((i) => i.date === day).sort(byTime);
          const visible = list.length > MAX ? list.slice(0, MAX - 1) : list;
          return (
            <div
              key={day}
              data-drop="month"
              data-date={day}
              onClick={(e) => e.target === e.currentTarget && click(() => onCreate(day, null))()}
              className={cx(
                "flex min-h-24 min-w-0 flex-col gap-1 border-t border-l border-line p-1 max-sm:p-0.5 md:min-h-28",
                !day.startsWith(month) && "bg-sunken",
                drag?.over === "month" && drag.preview.date === day && "bg-sunken ring-2 ring-accent ring-inset",
              )}
            >
              <button
                type="button"
                onClick={() => onPickDay(day)}
                aria-label={t.calendar.see(f.longDate(day))}
                aria-current={day === today ? "date" : undefined}
                className={cx(
                  "grid size-8 place-items-center rounded-full text-sm font-semibold hover:bg-line",
                  !day.startsWith(month) && "text-soft",
                  day === today && "bg-accent text-on-accent hover:bg-accent",
                )}
              >
                {Number(day.slice(8))}
              </button>
              {visible.map((item) => (
                <Chip
                  key={item.id}
                  item={item}
                  time
                  ghost={drag?.item.id === item.id}
                  onPointerDown={(e) => !item.external && begin(e, item, "move")}
                  onClick={click(() => onOpen(item))}
                />
              ))}
              {list.length > visible.length && (
                <button
                  type="button"
                  onClick={() => onSeeAll(day)}
                  aria-haspopup="dialog"
                  aria-label={t.calendar.moreOn(list.length - visible.length, f.longDate(day))}
                  data-track="calendar_more"
                  className="min-h-7 truncate rounded-md px-2 text-left text-[13px] font-semibold text-soft hover:text-ink"
                >
                  {t.calendar.more(list.length - visible.length)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
