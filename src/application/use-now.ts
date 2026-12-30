"use client";

import { useSyncExternalStore } from "react";

let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

const minute = () => Math.floor(Date.now() / 60_000) * 60_000;
const tick = () => {
  const next = minute();
  if (next === now) return;
  now = next;
  listeners.forEach((listener) => listener());
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    timer = setInterval(tick, 5_000);
    document.addEventListener("visibilitychange", tick);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    }
  };
}

function getSnapshot() {
  if (now === 0 || listeners.size === 0) now = minute();
  return now;
}

/** Current time, to the minute. This way "today" rolls over at midnight with the app open. */
export function useNow(): Date {
  return new Date(useSyncExternalStore(subscribe, getSnapshot, () => 0));
}
