import type { CSSProperties } from "react";

/** Puts a piece where it goes in the illustration, which is 2400 x 1080. */
export const place = (left: number, top: number, width: number, height: number): CSSProperties => ({
  left: `${(left / 2400) * 100}%`,
  top: `${(top / 1080) * 100}%`,
  width: `${(width / 2400) * 100}%`,
  height: `${(height / 1080) * 100}%`,
});

/** The same, from corner to corner. */
export const box = (left: number, top: number, right: number, bottom: number) =>
  place(left, top, right - left, bottom - top);

/** A path in steps, from 0 to 1. */
export const steps = (count: number) => Array.from({ length: count + 1 }, (_, i) => i / count);
