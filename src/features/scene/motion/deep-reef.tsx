import { useRef, type CSSProperties } from "react";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { box, place } from "./place";

/** Center and radius of each bubble. */
const BUBBLES: [x: number, y: number, radius: number][] = [
  [1130, 380, 7], [1146, 340, 5], [1122, 306, 8], [1980, 560, 6], [2000, 520, 9], [1010, 500, 5],
];

/** A bubble goes up and is gone, and a new one shows where it was. */
const rise = (radius: number) => {
  const up = (distance: number, sideways: number) =>
    `translate(${(sideways / radius) * 50}%, ${(-distance / radius) * 50}%)`;
  return [
    { opacity: 1, transform: up(0, 0) },
    { opacity: 1, transform: up(60, 7), offset: 0.2 },
    { opacity: 0.9, transform: up(120, -6), offset: 0.4 },
    { opacity: 0, transform: up(190, 6), offset: 0.62 },
    { opacity: 0, transform: up(0, 0), offset: 0.63 },
    { opacity: 0, transform: up(0, 0), offset: 0.85 },
    { opacity: 1, transform: up(0, 0) },
  ];
};

/** The whale and her calf drift up and down as if breathing, light shifts in the water, and now and then bubbles rise. */
export function DeepReef({ scene, scenes, moving }: MotionProps) {
  const bubbles = useRef<HTMLDivElement>(null);
  const shared = { art: "deep-reef", scene, scenes };

  useNowAndThen(moving, () => {
    Array.from(bubbles.current?.children ?? []).forEach((bubble, i) => {
      bubble.animate(rise(BUBBLES[i]?.[2] ?? 6), { duration: 6500, delay: i * 260, easing: "ease-in-out" });
    });
  });

  return (
    <>
      <div className="glimmer absolute [--most:0.8] [animation-duration:16s]" style={box(700, 0, 2300, 900)}>
        <Pieces {...shared} name="rays.webp" />
      </div>
      <div className="floating absolute" style={{ ...box(1163, 322, 2068, 677), "--by": "2%" } as CSSProperties}>
        <Pieces {...shared} name="whale.webp" />
      </div>
      <div
        className="floating absolute [animation-delay:-3s] [animation-duration:4.6s]"
        style={{ ...box(974, 517, 1307, 650), "--by": "4%" } as CSSProperties}
      >
        <Pieces {...shared} name="calf.webp" />
      </div>
      <div ref={bubbles}>
        {BUBBLES.map(([x, y, radius]) => (
          <span key={x} className="bubble absolute" style={place(x - radius, y - radius, 2 * radius, 2 * radius)} />
        ))}
      </div>
    </>
  );
}
