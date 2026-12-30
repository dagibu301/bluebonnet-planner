import type { CalendarItem, DateKey } from "./entities";

export const SNAP = 15;
export const DAY_MINUTES = 1440;

export type ScheduledItem = CalendarItem & { date: DateKey; start: number };

export const isTimed = (item: CalendarItem): item is ScheduledItem =>
  item.date !== null && item.start !== null;

export const snap = (minutes: number) => Math.round(minutes / SNAP) * SNAP;

/** Coloca un inicio dentro del día sin que el bloque se salga por abajo. */
export const clampStart = (start: number, duration: number) =>
  Math.max(0, Math.min(DAY_MINUTES - Math.min(duration, DAY_MINUTES), snap(start)));

export const clampDuration = (start: number, duration: number) =>
  Math.max(SNAP, Math.min(DAY_MINUTES - start, snap(duration)));

export function byTime(a: CalendarItem, b: CalendarItem): number {
  return (a.start ?? -1) - (b.start ?? -1) || a.title.localeCompare(b.title);
}

export interface Placed {
  item: ScheduledItem;
  lane: number;
  lanes: number;
}

/** Reparte en columnas los bloques que se cruzan en un mismo día. */
export function placeDay(items: readonly ScheduledItem[]): Placed[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.duration - a.duration);
  const placed: Placed[] = [];
  let cluster: Placed[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;

  const close = () => {
    for (const p of cluster) p.lanes = laneEnds.length;
    placed.push(...cluster);
    cluster = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    if (item.start >= clusterEnd) close();
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = item.start + item.duration;
    clusterEnd = Math.max(clusterEnd, item.start + item.duration);
    cluster.push({ item, lane, lanes: 1 });
  }
  close();
  return placed;
}
