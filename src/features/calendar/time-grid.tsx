"use client";

import { Check, Repeat } from "lucide-react";
import { useLayoutEffect, type KeyboardEvent, type RefObject } from "react";
import { useI18n } from "@/application/use-i18n";
import { COLOR_VALUES } from "@/components/colors";
import { cx } from "@/components/ui";
import { byTime, clampDuration, clampStart, DAY_MINUTES, isTimed, placeDay, SNAP } from "@/domain/calendar";
import { addDays } from "@/domain/dates";
import type { DateKey } from "@/domain/entities";
import type { CalendarEntry } from "@/domain/repeat";
import type { Format, Messages } from "@/i18n";
import { SourceMarks } from "./marks";
import type { useItemDrag } from "./use-item-drag";

const HOUR = 56;
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export interface CalendarViewProps {
  days: DateKey[];
  items: CalendarEntry[];
  today: DateKey;
  dragging: ReturnType<typeof useItemDrag>;
  onOpen: (item: CalendarEntry) => void;
  onCreate: (date: DateKey, start: number | null) => void;
  onChange: (item: CalendarEntry) => void;
  onPickDay: (date: DateKey) => void;
}

export function TimeGrid({
  days,
  items,
  today,
  dragging,
  onOpen,
  onCreate,
  onChange,
  onPickDay,
  nowMinutes,
  scroller,
}: CalendarViewProps & { nowMinutes: number; scroller: RefObject<HTMLDivElement | null> }) {
  const { t, f } = useI18n();
  const { drag, begin, click } = dragging;
  // While dragging, the block is drawn where it would land.
  const shown = drag ? [...items.filter((i) => i.id !== drag.item.id), drag.preview] : items;
  const columns = `56px repeat(${days.length}, minmax(0, 1fr))`;

  useLayoutEffect(() => {
    scroller.current?.scrollTo({ top: Math.max(0, (nowMinutes / 60 - 2.5) * HOUR) });
    // Only on open: after that, the person is in control.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Same as dragging, with the arrow keys. */
  const onKeyDown = (event: KeyboardEvent, item: CalendarEntry) => {
    if (item.start === null || item.date === null) return;
    const step = { ArrowUp: -SNAP, ArrowDown: SNAP }[event.key];
    const day = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step && event.shiftKey) {
      onChange({ ...item, duration: clampDuration(item.start, item.duration + step) });
    } else if (step) {
      onChange({ ...item, start: clampStart(item.start + step, item.duration) });
    } else if (day && days.includes(addDays(item.date, day))) {
      onChange({ ...item, date: addDays(item.date, day) });
    } else return;
    event.preventDefault();
  };

  return (
    <div
      ref={scroller}
      className="card scroll-thin relative h-[max(480px,calc(100dvh-220px))] overflow-y-auto overscroll-contain"
    >
      <div className="sticky top-0 z-20 border-b border-line bg-surface">
        <div className="grid" style={{ gridTemplateColumns: columns }}>
          <span />
          {days.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => onPickDay(day)}
              aria-label={f.longDate(day)}
              aria-current={day === today ? "date" : undefined}
              className="flex flex-col items-center gap-0.5 border-l border-line py-2 text-sm font-semibold text-soft hover:bg-sunken"
            >
              {f.date(day, { weekday: days.length > 1 ? "short" : "long" })}
              <span
                className={cx(
                  "grid size-9 place-items-center rounded-full font-display text-lg text-ink",
                  day === today && "bg-accent text-on-accent",
                )}
              >
                {Number(day.slice(8))}
              </span>
            </button>
          ))}
        </div>
        <div className="grid border-t border-line" style={{ gridTemplateColumns: columns }}>
          <span className="self-center pr-2 text-right text-xs leading-tight text-soft">{t.calendar.allDay}</span>
          {days.map((day) => (
            <div
              key={day}
              data-drop="allday"
              data-date={day}
              onClick={(e) => e.target === e.currentTarget && click(() => onCreate(day, null))()}
              className={cx(
                "grid min-h-9 content-start gap-1 border-l border-line p-1",
                drag?.over === "allday" && drag.preview.date === day && "bg-sunken",
              )}
            >
              {shown
                .filter((i) => i.date === day && i.start === null)
                .sort(byTime)
                .map((item) => (
                  <Chip
                    key={item.id}
                    item={item}
                    ghost={drag?.item.id === item.id}
                    onPointerDown={(e) => !item.external && begin(e, item, "move")}
                    onClick={click(() => onOpen(item))}
                  />
                ))}
            </div>
          ))}
        </div>
      </div>

      <div className="relative grid" style={{ gridTemplateColumns: columns, height: 24 * HOUR }}>
        <div aria-hidden className="relative">
          {HOURS.slice(1).map((hour) => (
            <span
              key={hour}
              className="absolute right-2 -translate-y-1/2 text-xs whitespace-nowrap text-soft"
              style={{ top: hour * HOUR }}
            >
              {f.time(hour * 60)}
            </span>
          ))}
        </div>
        {days.map((day) => (
          <div
            key={day}
            data-drop="grid"
            data-date={day}
            className={cx("relative border-l border-line", day === today && "bg-sunken")}
            style={{
              backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px)",
              backgroundSize: `100% ${HOUR}px`,
              backgroundPositionY: -1,
            }}
            onClick={(event) => {
              if (event.target !== event.currentTarget) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const minutes = ((event.clientY - rect.top) / rect.height) * DAY_MINUTES;
              click(() => onCreate(day, Math.min(23 * 60, Math.floor(minutes / 30) * 30)))();
            }}
          >
            {placeDay(shown.filter(isTimed).filter((i) => i.date === day)).map(({ item, lane, lanes }) => {
              const height = (item.duration / 60) * HOUR - 2;
              const active = drag?.item.id === item.id;
              return (
                <div
                  key={item.id}
                  className={cx("group @container absolute p-px", active ? "z-10" : "z-0")}
                  style={{
                    top: (item.start / 60) * HOUR,
                    height: height + 2,
                    left: `${(lane / lanes) * 100}%`,
                    width: `${100 / lanes}%`,
                  }}
                >
                  <button
                    type="button"
                    onPointerDown={(e) => !item.external && begin(e, item, "move")}
                    onClick={click(() => onOpen(item))}
                    onKeyDown={(e) => !item.external && onKeyDown(e, item)}
                    aria-label={item.external ? externalLabel(item, f, t) : t.calendar.item(
                      item.title,
                      f.longDate(day),
                      f.time(item.start),
                      f.time(item.start + item.duration),
                      item.done,
                      item.series !== undefined,
                    )}
                    className={cx(
                      "flex size-full touch-manipulation flex-col items-start overflow-hidden rounded-lg px-2 text-left text-[13px] leading-tight select-none",
                      item.external ? "border text-ink" : "cursor-grab text-white",
                      height < 34 ? "justify-center" : "pt-1.5",
                      item.done && !active && "opacity-60",
                      active && "cursor-grabbing shadow-xl ring-2 ring-ink",
                    )}
                    style={blockStyle(item)}
                  >
                    <span className="flex w-full items-start gap-1">
                      <span className={cx("min-w-0 flex-1 font-semibold", height < 60 ? "truncate" : "line-clamp-3", item.done && "line-through")}>
                        {item.series && <RepeatMark />}
                        {item.title || t.google.busy}
                      </span>
                      <SourceMarks item={item} className="@max-[5.5rem]:hidden" />
                    </span>
                    {(height >= 34 || active) && (
                      <span className="max-w-full truncate">
                        {active
                          ? t.calendar.range(f.time(item.start), f.time(item.start + item.duration))
                          : f.time(item.start)}
                      </span>
                    )}
                  </button>
                  {!item.external && (
                    <div
                      onPointerDown={(e) => begin(e, item, "resize")}
                      className="absolute inset-x-1 bottom-0 h-2.5 cursor-ns-resize touch-none"
                    >
                      <span className="mx-auto mt-0.5 block h-[3px] w-6 rounded-full bg-white/70 opacity-0 group-hover:opacity-100 pointer-coarse:opacity-100" />
                    </div>
                  )}
                </div>
              );
            })}
            {day === today && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-accent before:absolute before:-top-[4px] before:-left-[5px] before:size-2.5 before:rounded-full before:bg-accent"
                style={{ top: (nowMinutes / 60) * HOUR }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Your own items are solid; Google's are a soft tint with a border. */
const blockStyle = ({ external, color }: CalendarEntry) =>
  external
    ? {
        background: `color-mix(in oklab, ${external.calendar.color} 20%, var(--surface))`,
        borderColor: `color-mix(in oklab, ${external.calendar.color} 75%, var(--ink))`,
      }
    : { background: COLOR_VALUES[color] };

const externalLabel = (item: CalendarEntry, f: Format, t: Messages) =>
  [
    item.title || t.google.busy,
    item.date && f.longDate(item.date),
    item.start === null ? t.calendar.allDay : t.calendar.range(f.time(item.start), f.time(item.start + item.duration)),
    item.external && t.google.from(item.external.calendar.name),
  ].join(", ");

function RepeatMark({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <Repeat
      size={11}
      strokeWidth={2.5}
      role="img"
      aria-label={t.calendar.repeating}
      className={cx("mr-1 inline-block align-[-1px]", className)}
    />
  );
}

export function Chip({
  item,
  ghost,
  time,
  ...props
}: {
  item: CalendarEntry;
  ghost?: boolean;
  time?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { t, f } = useI18n();
  return (
    <button
      type="button"
      className={cx(
        "flex min-h-7 w-full min-w-0 touch-manipulation items-center gap-1 rounded-md px-2 text-left text-[13px] font-semibold select-none",
        item.external ? "border text-ink" : "cursor-grab text-white",
        // The month view on phones fits few letters: they go to the title, with no time or ellipsis.
        time && "max-sm:gap-0.5 max-sm:px-1 max-sm:text-xs",
        item.done && "line-through opacity-60",
        ghost && "opacity-80 ring-2 ring-ink",
      )}
      style={blockStyle(item)}
      aria-label={item.external && externalLabel(item, f, t)}
      {...props}
    >
      {item.done && <Check size={13} strokeWidth={3} className={cx("shrink-0", time && "max-sm:hidden")} aria-label={t.calendar.done} />}
      <span className={cx("truncate", time && "max-sm:text-clip")}>
        {item.series && <RepeatMark className={cx(time && "max-sm:hidden")} />}
        {time && item.start !== null && <span className="font-normal max-sm:hidden">{f.time(item.start)} </span>}
        {item.title || t.google.busy}
      </span>
      <SourceMarks item={item} className={cx("ml-auto", time && "max-md:hidden")} />
    </button>
  );
}
