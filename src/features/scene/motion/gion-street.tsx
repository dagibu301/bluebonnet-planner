import { useRef, type CSSProperties } from "react";
import type { Scene } from "@/domain/entities";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { box } from "./place";

/** What the tree drops: petals by day, leaves at sunset, snow at night. At sunrise it's green and keeps them. */
const FALLING: Record<Scene, { count: number; seconds: number; size: number } | null> = {
  sunrise: null,
  day: { count: 9, seconds: 19, size: 26 },
  sunset: { count: 9, seconds: 17, size: 26 },
  night: { count: 26, seconds: 26, size: 8 },
};

/** Curtains at the doors, from left to right. */
const CURTAINS = [
  box(350, 583, 473, 710),
  box(652, 606, 734, 697),
  box(1747, 622, 1798, 689),
  box(1891, 607, 1964, 697),
];
const PIECES = ["curtain1", "curtain2", "curtain4", "curtain3"];
const BREEZE = [0, -7, 3, -5, 2, 0].map((degrees) => ({ transform: `skewX(${degrees}deg)`, easing: "ease-in-out" }));

/** Spread out evenly but in no visible order, always the same. */
const scatter = (i: number, step: number) => (i * step) % 1;

/** Petals, leaves or snow fall on the street, and now and then a breeze goes through the curtains. */
export function GionStreet({ scene, scenes, moving }: MotionProps) {
  const curtains = useRef<HTMLDivElement>(null);
  const falling = FALLING[scene];

  useNowAndThen(moving, () => {
    Array.from(curtains.current?.children ?? []).forEach((curtain, i) => {
      curtain.animate(BREEZE, { duration: 4200, delay: i * 450 });
    });
  });

  return (
    <>
      <div ref={curtains}>
        {CURTAINS.map((position, i) => (
          <div key={PIECES[i]} className="absolute origin-top" style={position}>
            <Pieces art="gion-street" name={`${PIECES[i]}.webp`} scene={scene} scenes={scenes} />
          </div>
        ))}
      </div>
      {falling && (
        <div key={scene} className="absolute inset-0 transition-opacity duration-900 starting:opacity-0">
          {Array.from({ length: falling.count }, (_, i) => {
            const near = 0.75 + 0.5 * scatter(i, 0.382);
            const time = falling.seconds / near;
            return (
              <div
                key={i}
                className="falling"
                style={{
                  left: `${4 + 92 * scatter(i + 1, 0.618)}%`,
                  width: `${((falling.size * near) / 2400) * 100}%`,
                  "--time": `${time.toFixed(1)}s`,
                  "--start": `${(-time * scatter(i, 0.7549)).toFixed(1)}s`,
                } as CSSProperties}
              >
                {scene === "night" ? (
                  <span className="snowflake" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- small, and already the right format
                  <img src={`/art/gion-street/motion/${scene}-petal.webp`} alt="" draggable={false} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
