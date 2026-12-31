import type { CSSProperties } from "react";

/** Puts a piece where it goes in the illustration, which is 2400 x 1080. */
export const place = (left: number, top: number, width: number, height: number): CSSProperties => ({
  left: `${(left / 2400) * 100}%`,
  top: `${(top / 1080) * 100}%`,
  width: `${(width / 2400) * 100}%`,
  height: `${(height / 1080) * 100}%`,
});
