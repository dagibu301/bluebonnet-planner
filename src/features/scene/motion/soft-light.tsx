import { useRef } from "react";
import type { Scene } from "@/domain/entities";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { place } from "./place";

const piece = (scene: Scene, name: string) => `/art/soft-light/motion/${scene}-${name}.svg`;

/** Center and radius of the sun, or the moon, and the color of the glow around it. At sunrise the mesas hide half of it. */
const GLOW: Record<Scene, [x: number, y: number, radius: number, color: string]> = {
  sunrise: [1652, 474, 0, "#ffe2a8"],
  day: [1700, 236, 60, "#fff3c4"],
  sunset: [1640, 418, 74, "#ffd48a"],
  night: [1760, 214, 52, "#b9c9f5"],
};
const GLOW_RADIUS = 250;

/** Where the fish leaps: how far, how high, and the height of the water, in units of the illustration. */
const LEAP = { x: 1262, water: 828, length: 92, height: 56 };
const FISH = { width: 40, height: 20 };
/** How far under the water it starts and ends. Tilted, it takes up more height. */
const DEPTH = 30;

/** The leap: a parabola with the fish facing where it goes. Percentages are of its own size, so it works on any screen. */
const ARC = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  const x = LEAP.length * t;
  const y = DEPTH - 4 * (LEAP.height + DEPTH) * t * (1 - t);
  const angle = Math.atan2(-4 * (LEAP.height + DEPTH) * (1 - 2 * t), LEAP.length);
  // Softened: at this size, a fish going in completely upright looks like a stick.
  return {
    opacity: 1,
    transform: `translate(${(x / FISH.width) * 100}%, ${(y / FISH.height) * 100}%) rotate(${angle * 0.75}rad)`,
  };
});
const RIPPLE = [
  { opacity: 0.8, transform: "scale(0.15)" },
  { opacity: 0, transform: "scale(1)" },
];

/** The windmill turns, smoke rises from the chimney, the sun glows a little, and now and then a fish leaps in the creek. */
export function SoftLight({ scene, scenes, moving }: MotionProps) {
  const fish = useRef<HTMLImageElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const back = useRef<HTMLSpanElement>(null);

  useNowAndThen(moving, () => {
    fish.current?.animate(ARC, { duration: 1050 });
    out.current?.animate(RIPPLE, { duration: 1500, easing: "ease-out" });
    back.current?.animate(RIPPLE, { duration: 1900, delay: 950, easing: "ease-out" });
  });

  const pieces = (name: string) =>
    scenes.map((s) => (
      // eslint-disable-next-line @next/next/no-img-element -- a small SVG
      <img
        key={s}
        src={piece(s, name)}
        alt=""
        draggable={false}
        className="absolute inset-0 size-full transition-opacity duration-900"
        style={{ opacity: s === scene ? 1 : 0 }}
      />
    ));

  return (
    <>
      {scenes.map((s) => {
        const [x, y, radius, color] = GLOW[s];
        const edge = (radius / GLOW_RADIUS) * 100;
        return (
          <div
            key={s}
            className="absolute transition-opacity duration-900"
            style={{ ...place(x - GLOW_RADIUS, y - GLOW_RADIUS, 2 * GLOW_RADIUS, 2 * GLOW_RADIUS), opacity: s === scene ? 1 : 0 }}
          >
            <div className="glow size-full rounded-full" style={{ background: `radial-gradient(closest-side, transparent ${edge - 0.4}%, ${color} ${edge}%, transparent)` }} />
          </div>
        );
      })}

      <div className="windmill absolute" style={place(905 - 70, 462 - 70, 140, 140)}>
        {pieces("wheel")}
      </div>

      {/* Two ribbons at different speeds, so it never looks like it repeats. */}
      <div className="smoke absolute" style={place(1487, 356, 82, 158)}>
        <div>{pieces("smoke")}</div>
        <div>{pieces("smoke")}</div>
      </div>

      {/* Ends at the water, so the fish comes out of it and goes back in. */}
      <div className="absolute overflow-hidden" style={place(LEAP.x - 60, LEAP.water - 120, LEAP.length + 160, 120)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
        <img
          ref={fish}
          src={piece(scene, "fish")}
          alt=""
          draggable={false}
          className="absolute opacity-0"
          style={{
            left: `${(60 / (LEAP.length + 160)) * 100}%`,
            bottom: 0,
            width: `${(FISH.width / (LEAP.length + 160)) * 100}%`,
          }}
        />
      </div>
      {[
        { ref: out, x: LEAP.x + 18 },
        { ref: back, x: LEAP.x + LEAP.length + 22 },
      ].map(({ ref, x }) => (
        <span key={x} ref={ref} className="ripple absolute rounded-[50%] opacity-0" style={place(x - 38, LEAP.water - 7, 76, 15)} />
      ))}
    </>
  );
}
