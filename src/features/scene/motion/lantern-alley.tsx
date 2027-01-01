import { useRef, type CSSProperties } from "react";
import type { Scene } from "@/domain/entities";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { box, place } from "./place";

/** Bulbs along the string of lights: left end, right end, and how much it sags. */
const BULBS = Array.from({ length: 7 }, (_, i) => {
  const t = (i + 0.5) / 7;
  return { x: 836 + 710 * t, y: 529 - 152 * t + 238 * t * (1 - t) };
});
const GLOW = 88;
/** They hardly show by day. */
const LIT: Record<Scene, number> = { sunrise: 0.55, day: 0.45, sunset: 1, night: 1 };

const WAG = [0, 22, -8, 18, -5, 0].map((degrees) => ({ transform: `rotate(${degrees}deg)`, easing: "ease-in-out" }));

/** Each bulb brightens and dims at its own pace, and now and then the cat on the roof moves its tail. */
export function LanternAlley({ scene, scenes, moving }: MotionProps) {
  const tail = useRef<HTMLDivElement>(null);
  const shared = { art: "lantern-alley", scene, scenes };

  useNowAndThen(moving, () => {
    tail.current?.animate(WAG, { duration: 3200 });
  });

  return (
    <>
      <div className="absolute inset-0 transition-opacity duration-900" style={{ opacity: LIT[scene] }}>
        {BULBS.map(({ x, y }, i) => (
          <span
            key={x}
            className="bulb glimmer absolute"
            style={{
              ...place(x - GLOW / 2, y - GLOW / 2, GLOW, GLOW),
              animationDuration: `${5 + ((i * 3) % 7) * 0.7}s`,
              animationDelay: `${-1.7 * i}s`,
            } as CSSProperties}
          />
        ))}
      </div>
      <div ref={tail} className="absolute origin-[19%_78%]" style={box(1676, 220, 1701, 254)}>
        <Pieces {...shared} name="tail.webp" />
      </div>
      <div className="absolute" style={box(1652, 198, 1689, 256)}>
        <Pieces {...shared} name="cat.webp" />
      </div>
    </>
  );
}
