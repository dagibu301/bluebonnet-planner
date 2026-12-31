import { useEffect, useRef } from "react";

/** Seconds until the first one, and between one and the next. */
const FIRST = [15, 35] as const;
const NEXT = [60, 120] as const;

/** Plays a small surprise every minute or two, never at the same rhythm, unless nobody is looking. */
export function useNowAndThen(moving: boolean, play: () => void) {
  const latest = useRef(play);
  useEffect(() => {
    latest.current = play;
  });
  useEffect(() => {
    if (!moving) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = ([from, to]: readonly [number, number]) => {
      timer = setTimeout(() => {
        if (!document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) latest.current();
        wait(NEXT);
      }, (from + Math.random() * (to - from)) * 1000);
    };
    wait(FIRST);
    return () => clearTimeout(timer);
  }, [moving]);
}
