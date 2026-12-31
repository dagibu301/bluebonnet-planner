import { useEffect, useRef } from "react";

/** Seconds until the first one after opening the app or choosing the style, and between one and the next. */
const FIRST = [2.5, 3.5] as const;
const NEXT = [60, 120] as const;

/** Plays a small surprise every minute or two, never at the same rhythm, unless nobody is looking. */
export function useNowAndThen(moving: boolean, play: () => void) {
  const latest = useRef(play);
  // Coming back from another page isn't a new start: otherwise it would play on every visit.
  const started = useRef(false);
  useEffect(() => {
    latest.current = play;
  });
  useEffect(() => {
    if (!moving) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = ([from, to]: readonly [number, number]) => {
      timer = setTimeout(() => {
        if (!document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          started.current = true;
          latest.current();
        }
        wait(NEXT);
      }, (from + Math.random() * (to - from)) * 1000);
    };
    wait(started.current ? NEXT : FIRST);
    return () => clearTimeout(timer);
  }, [moving]);
}
