import { useRef, type CSSProperties } from "react";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { box, place, steps } from "./place";

/** The part of the sky the planet and the dunes leave open: moons go behind them. */
const SKY = { left: 700, top: 90, right: 2400, bottom: 760 };
const PLANET = { x: 1566, y: 520 };
/** Orbits are flattened circles, tilted as in the drawing. */
const FLAT = 0.4;
const TILT = (-16 * Math.PI) / 180;

/** Size of the piece, radius of the orbit, where in it the moon is drawn (degrees), and minutes to go around. */
const MOONS = [
  { size: 49, radius: 430, at: 214, minutes: 8 },
  { size: 74, radius: 610, at: 318, minutes: 12 },
  { size: 39, radius: 830, at: 205, minutes: 18 },
];

/** A pendulum's pace, which is what a turn looks like from the side. Browsers without linear() use the close one in the CSS. */
const PENDULUM = `linear(${steps(40)
  .map((t) => ((1 - Math.cos(Math.PI * t)) / 2).toFixed(4))
  .join(", ")})`;

/** One of the two swings that make an orbit: how wide, and how far along it starts. */
function swing(along: number, across: number, at: number, minutes: number) {
  const time = minutes * 60;
  const phase = (at * Math.PI) / 180 - Math.atan2(across, along);
  const turns = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
  return {
    width: Math.hypot(along, across),
    style: { "--time": `${time / 2}s`, "--start": `${(-turns * time).toFixed(2)}s`, animationTimingFunction: PENDULUM },
  };
}

/** A streak that crosses the open sky between the title and the planet. */
const STAR = { left: 1400, top: 120, width: 190, height: 4 };
const STREAK = [
  { opacity: 0, transform: "rotate(140deg) translateX(0) scaleX(0.2)" },
  { opacity: 0.95, transform: "rotate(140deg) translateX(40%) scaleX(1)", offset: 0.35 },
  { opacity: 0, transform: "rotate(140deg) translateX(125%) scaleX(0.6)" },
];

/** The moons follow their orbits, too slowly to see it happen. At night, now and then, a shooting star. */
export function LittleCosmos({ scene, scenes, moving }: MotionProps) {
  const star = useRef<HTMLSpanElement>(null);

  useNowAndThen(moving && scene === "night", () => {
    star.current?.animate(STREAK, { duration: 1100, easing: "ease-out" });
  });

  return (
    <>
      <div
        className="absolute [mask:url(/art/little-cosmos/motion/sky.webp)_0_0/100%_100%]"
        style={box(SKY.left, SKY.top, SKY.right, SKY.bottom)}
      >
        {MOONS.map(({ size, radius, at, minutes }, i) => {
          const x = swing(radius * Math.cos(TILT), -radius * FLAT * Math.sin(TILT), at, minutes);
          const y = swing(radius * Math.sin(TILT), radius * FLAT * Math.cos(TILT), at, minutes);
          return (
            <div
              key={radius}
              className="moon"
              style={{
                left: `${((PLANET.x - size / 2 - SKY.left) / (SKY.right - SKY.left)) * 100}%`,
                top: `${((PLANET.y - size / 2 - SKY.top) / (SKY.bottom - SKY.top)) * 100}%`,
                width: `${(size / (SKY.right - SKY.left)) * 100}%`,
                aspectRatio: 1,
                "--x": x.width,
                ...x.style,
              } as CSSProperties}
            >
              <div className="inset-0" style={{ "--x": 0, "--y": y.width, ...y.style } as CSSProperties}>
                <Pieces art="little-cosmos" name={`moon${i + 1}.webp`} scene={scene} scenes={scenes} />
              </div>
            </div>
          );
        })}
      </div>
      <span
        ref={star}
        className="shooting-star absolute origin-left opacity-0"
        style={place(STAR.left, STAR.top, STAR.width, STAR.height)}
      />
    </>
  );
}
