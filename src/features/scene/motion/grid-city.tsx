import { useRef } from "react";
import type { MotionProps } from ".";
import { useNowAndThen } from "./now-and-then";
import { Pieces } from "./pieces";
import { box, steps } from "./place";

/** The drawing is 600 x 270 pixels, and everything moves a whole number of them. */
const pixels = (left: number, top: number, right: number, bottom: number) =>
  box(left * 4, top * 4, right * 4, bottom * 4);

/** The train pulls out to the left, and after a while comes in from the right and stops where it was. */
const TRAIN = { left: 188, right: 292 };
const RIDE = { leave: 10, away: 2, arrive: 13 };
const RIDE_TIME = RIDE.leave + RIDE.away + RIDE.arrive;
const railway = (pixel: number, seconds: number) => ({
  offset: seconds / RIDE_TIME,
  transform: `translateX(${(pixel / (TRAIN.right - TRAIN.left)) * 100}%)`,
  easing: "step-end",
});
const RIDE_FRAMES = [
  ...steps(TRAIN.right).map((t) => railway(-TRAIN.right * t, RIDE.leave * Math.sqrt(t))),
  ...steps(600 - TRAIN.left).map((t) =>
    railway((600 - TRAIN.left) * (1 - t), RIDE.leave + RIDE.away + RIDE.arrive * (1 - Math.sqrt(1 - t))),
  ),
];

/** The cat's tail goes from one drawing to the other and back. */
const flick = (rest: number) =>
  [0, 1, 0, 1, 0, 0].map((other) => ({ opacity: other ? 1 - rest : rest, easing: "step-end" }));

/** The river glitters, the train goes round, and the cat on the bench flicks its tail. */
export function GridCity({ scene, scenes, moving }: MotionProps) {
  const train = useRef<HTMLDivElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const flicked = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const shared = { art: "grid-city", scene, scenes };

  useNowAndThen(moving, () => {
    if (turn.current++ % 2 === 0) {
      train.current?.animate(RIDE_FRAMES, { duration: RIDE_TIME * 1000 });
    } else {
      tail.current?.animate(flick(1), { duration: 2000 });
      flicked.current?.animate(flick(0), { duration: 2000 });
    }
  });

  return (
    <>
      <div className="absolute" style={pixels(0, 174, 600, 194)}>
        <div className="blinking absolute inset-0">
          <Pieces {...shared} name="glints1.webp" />
        </div>
        <div className="blinking absolute inset-0 [animation-delay:-3s] [animation-duration:7s]">
          <Pieces {...shared} name="glints2.webp" />
        </div>
      </div>
      <div ref={train} className="absolute" style={pixels(TRAIN.left, 139, TRAIN.right, 152)}>
        <Pieces {...shared} name="train.webp" />
      </div>
      {/* The trees at each end stand in front of the train. */}
      <div className="absolute" style={pixels(0, 137, 48, 155)}>
        <Pieces {...shared} name="tree1.webp" />
      </div>
      <div className="absolute" style={pixels(536, 137, 600, 155)}>
        <Pieces {...shared} name="tree2.webp" />
      </div>
      <div ref={tail} className="absolute" style={pixels(534, 185, 546, 195)}>
        <Pieces {...shared} name="tail1.webp" />
      </div>
      <div ref={flicked} className="absolute opacity-0" style={pixels(534, 185, 546, 195)}>
        <Pieces {...shared} name="tail2.webp" />
      </div>
    </>
  );
}
