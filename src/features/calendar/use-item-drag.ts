"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { clampDuration, clampStart, DAY_MINUTES } from "@/domain/calendar";
import type { CalendarEntry } from "@/domain/repeat";

/**
 * Dragging over the calendar. Drop zones are marked in the HTML:
 *   data-drop="grid"  data-date  column with hours
 *   data-drop="allday" data-date  no time
 *   data-drop="month" data-date  changes the day and keeps the time
 *   data-drop="tray"              back to "unscheduled"
 */
export interface DragState {
  item: CalendarEntry;
  mode: "move" | "resize";
  /** How it would look if dropped now. */
  preview: CalendarEntry;
  over: "grid" | "allday" | "month" | "tray" | null;
  x: number;
  y: number;
}

const MOUSE_SLOP = 5;
const TOUCH_SLOP = 9;
const TOUCH_HOLD_MS = 260;
const EDGE = 48;

export function useItemDrag(
  scroller: RefObject<HTMLElement | null>,
  onDrop: (item: CalendarEntry) => void,
) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const suppressClick = useRef(false);
  const cleanup = useRef<(() => void) | null>(null);
  const drop = useRef(onDrop);
  useEffect(() => {
    drop.current = onDrop;
  });
  useEffect(() => () => cleanup.current?.(), []);

  const begin = useCallback(
    (event: PointerEvent<HTMLElement>, item: CalendarEntry, mode: DragState["mode"]) => {
      if (event.button !== 0 || cleanup.current) return;
      if (mode === "resize") event.stopPropagation();
      const touch = event.pointerType !== "mouse";
      const { pointerId, clientX: x0, clientY: y0 } = event;
      const box = event.currentTarget.getBoundingClientRect();
      // The block is held where it was touched, not by its top edge.
      const inGrid = event.currentTarget.closest('[data-drop="grid"]') !== null;
      const grab = mode === "move" && inGrid ? ((y0 - box.top) / box.height) * item.duration : 0;

      let current: DragState | null = null;
      let point = { x: x0, y: y0 };
      let frame = 0;
      suppressClick.current = false;

      const resolve = (): Pick<DragState, "preview" | "over"> => {
        const last = { preview: current?.preview ?? item, over: current?.over ?? null };
        if (mode === "resize") {
          const column = document.querySelector<HTMLElement>(`[data-drop="grid"][data-date="${item.date}"]`);
          if (!column || item.start === null) return last;
          const rect = column.getBoundingClientRect();
          const end = ((point.y - rect.top) / rect.height) * DAY_MINUTES;
          return { over: "grid", preview: { ...item, duration: clampDuration(item.start, end - item.start) } };
        }
        const zone = document
          .elementsFromPoint(point.x, point.y)
          .map((el) => el.closest<HTMLElement>("[data-drop]"))
          .find((el) => el !== null);
        if (!zone) return last;
        const over = zone.dataset.drop as DragState["over"];
        const date = zone.dataset.date ?? null;
        if (over === "tray") return { over, preview: { ...item, date: null, start: null } };
        if (over === "allday") return { over, preview: { ...item, date, start: null } };
        if (over === "month") return { over, preview: { ...item, date } };
        const rect = zone.getBoundingClientRect();
        const minutes = ((point.y - rect.top) / rect.height) * DAY_MINUTES - grab;
        return { over, preview: { ...item, date, start: clampStart(minutes, item.duration) } };
      };

      const refresh = () => {
        current = { item, mode, ...resolve(), ...point };
        setDrag(current);
      };

      const autoScroll = () => {
        const element = scroller.current;
        if (element) {
          const rect = element.getBoundingClientRect();
          const inside = point.x >= rect.left && point.x <= rect.right;
          const speed =
            inside && point.y > rect.bottom - EDGE && point.y < rect.bottom + EDGE
              ? 9
              : inside && point.y < rect.top + EDGE * 2 && point.y > rect.top + EDGE && mode === "move"
                ? -9
                : 0;
          if (speed) {
            const before = element.scrollTop;
            element.scrollTop += speed;
            if (element.scrollTop !== before) refresh();
          }
        }
        // The month view has no scroll of its own: the page scrolls.
        if (!element) {
          // Picking up something already near the edge doesn't scroll the page: you have to move toward it.
          const down = point.y > window.innerHeight - EDGE && point.y > y0 + EDGE / 2;
          const up = point.y < EDGE && point.y < y0 - EDGE / 2;
          const speed = down ? 9 : up ? -9 : 0;
          const before = window.scrollY;
          if (speed) window.scrollBy(0, speed);
          if (window.scrollY !== before) refresh();
        }
        frame = requestAnimationFrame(autoScroll);
      };

      const activate = () => {
        clearTimeout(hold);
        document.body.style.userSelect = "none";
        document.body.style.cursor = mode === "resize" ? "ns-resize" : "grabbing";
        frame = requestAnimationFrame(autoScroll);
        refresh();
      };
      const hold = touch && mode === "move" ? setTimeout(activate, TOUCH_HOLD_MS) : undefined;

      const finish = (commit: boolean) => {
        clearTimeout(hold);
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("keydown", onKey, true);
        window.removeEventListener("touchmove", onTouchMove);
        document.body.style.userSelect = "";
        document.body.style.cursor = "";
        cleanup.current = null;
        if (!current) return;
        // The browser sends a click after the drop: it must not open the editor.
        suppressClick.current = true;
        setTimeout(() => (suppressClick.current = false), 0);
        const { preview } = current;
        const changed =
          preview.date !== item.date || preview.start !== item.start || preview.duration !== item.duration;
        setDrag(null);
        if (commit && changed) drop.current(preview);
      };

      const onMove = (e: globalThis.PointerEvent) => {
        if (e.pointerId !== pointerId) return;
        point = { x: e.clientX, y: e.clientY };
        if (current) return refresh();
        const distance = Math.hypot(point.x - x0, point.y - y0);
        if (touch && mode === "move") {
          // Moving the finger too early means scrolling the page, not dragging.
          if (distance > TOUCH_SLOP) finish(false);
        } else if (distance > MOUSE_SLOP) activate();
      };
      const onUp = (e: globalThis.PointerEvent) => e.pointerId === pointerId && finish(true);
      const onCancel = (e: globalThis.PointerEvent) => e.pointerId === pointerId && finish(false);
      const onKey = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || !current) return;
        e.preventDefault();
        finish(false);
      };
      const onTouchMove = (e: TouchEvent) => {
        if (current) e.preventDefault();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("keydown", onKey, true);
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      cleanup.current = () => finish(false);
    },
    [scroller],
  );

  /** Wraps an onClick to ignore the click that arrives after a drop. */
  const click = useCallback(
    (action: () => void) => () => {
      if (!suppressClick.current) action();
    },
    [],
  );

  return { drag, begin, click };
}
