import { useRef } from "react";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { box, steps } from "./place";

const LEAF = 30;
/** Where leaves let go, under the crown of the oak. */
const BRANCHES = [1440, 1530, 1770, 1850];

/** Down 190 and a little to one side, swaying less as it nears the grass. In percentages of the leaf. */
const FALL = steps(32).map((t) => {
  const x = 40 * t + 26 * Math.sin(t * Math.PI * 5) * (1 - t * 0.5);
  const y = 190 * t - 6 * Math.abs(Math.sin(t * Math.PI * 5));
  return {
    opacity: Math.min(1, t * 12, (1 - t) * 6),
    transform: `translate(${(x / LEAF) * 100}%, ${(y / LEAF) * 100}%) rotate(${50 * Math.cos(t * Math.PI * 5)}deg)`,
  };
});

/** Light comes and goes on the river, smoke rises from the cottage, and now and then the oak drops a leaf. */
export function PaintedMeadow({ scene, scenes, moving }: MotionProps) {
  const leaf = useRef<HTMLDivElement>(null);
  const branch = useRef(0);
  const shared = { art: "painted-meadow", scene, scenes };

  useNowAndThen(moving, () => {
    const { current } = leaf;
    if (!current) return;
    current.style.left = `${((BRANCHES[branch.current++ % BRANCHES.length] ?? 0) / 2400) * 100}%`;
    current.animate(FALL, { duration: 7500 });
  });

  return (
    <>
      <div className="absolute" style={box(0, 590, 1400, 800)}>
        <div className="glimmer absolute inset-0 [animation-duration:9s]">
          <Pieces {...shared} name="glints1.webp" />
        </div>
        <div className="glimmer absolute inset-0 [animation-delay:-5s] [animation-duration:11s]">
          <Pieces {...shared} name="glints2.webp" />
        </div>
      </div>
      <div className="smoke leaning absolute" style={box(916, 424, 968, 532)}>
        <div>
          <Pieces {...shared} name="smoke.webp" />
        </div>
        <div>
          <Pieces {...shared} name="smoke.webp" />
        </div>
      </div>
      <div ref={leaf} className="absolute opacity-0" style={box(1440, 470, 1440 + LEAF, 470 + LEAF)}>
        <Pieces {...shared} name="leaf.webp" />
      </div>
    </>
  );
}
