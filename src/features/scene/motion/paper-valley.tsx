import { useRef } from "react";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { place, steps } from "./place";

const PLANE = { width: 105, height: 70 };

/** From the hills on the left to the sky on the right, in long lazy curves. */
const height = (t: number) => 540 - 330 * t + 34 * Math.sin(t * Math.PI * 3);
const FLIGHT = steps(48).map((t) => {
  const x = -140 + 2700 * t;
  const slope = Math.atan2(height(t + 0.01) - height(t - 0.01), 2700 * 0.02);
  return {
    opacity: 1,
    transform: `translate(${(x / PLANE.width) * 100}%, ${(height(t) / PLANE.height) * 100}%) rotate(${slope * 1.4}rad)`,
  };
});

/** The clouds sway as if they hung from a thread, and now and then a paper plane goes by. */
export function PaperValley({ scene, scenes, moving }: MotionProps) {
  const plane = useRef<HTMLDivElement>(null);
  const shared = { art: "paper-valley", scene, scenes };

  useNowAndThen(moving, () => {
    plane.current?.animate(FLIGHT, { duration: 15000 });
  });

  return (
    <>
      <div className="hanging absolute" style={place(1914, 256, 199, 133)}>
        <Pieces {...shared} name="cloud1.webp" />
      </div>
      <div className="hanging absolute [animation-delay:-4s] [animation-duration:5.5s]" style={place(1659, 361, 148, 104)}>
        <Pieces {...shared} name="cloud2.webp" />
      </div>
      <div ref={plane} className="absolute opacity-0" style={place(0, 0, PLANE.width, PLANE.height)}>
        <Pieces {...shared} name="plane.webp" />
      </div>
    </>
  );
}
