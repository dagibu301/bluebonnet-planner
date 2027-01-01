import type { ComponentType } from "react";
import type { ArtStyle, Scene } from "@/domain/entities";
import { DeepReef } from "./deep-reef";
import { GionStreet } from "./gion-street";
import { GridCity } from "./grid-city";
import { LanternAlley } from "./lantern-alley";
import { LittleCosmos } from "./little-cosmos";
import { PaintedMeadow } from "./painted-meadow";
import { PaperValley } from "./paper-valley";
import { SoftLight } from "./soft-light";

export interface MotionProps {
  scene: Scene;
  /** Times of day to draw: the visible one and, once the browser is idle, the rest. */
  scenes: readonly Scene[];
  /** Whether there can be surprises. The slow movements pause on their own (see [data-still] in styles/motion.css). */
  moving: boolean;
}

/** What moves in each scenery. */
export const MOTION: Record<ArtStyle, ComponentType<MotionProps>> = {
  softLight: SoftLight,
  paintedMeadow: PaintedMeadow,
  gridCity: GridCity,
  paperValley: PaperValley,
  deepReef: DeepReef,
  littleCosmos: LittleCosmos,
  lanternAlley: LanternAlley,
  gionStreet: GionStreet,
};
