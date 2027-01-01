import type { Scene } from "@/domain/entities";

interface PiecesProps {
  /** Folder in public/art. */
  art: string;
  /** File name, without the time of day it starts with. */
  name: string;
  scene: Scene;
  scenes: readonly Scene[];
}

/** One piece as it looks at each time of day, fading from one to the next. It fills its container. */
export const Pieces = ({ art, name, scene, scenes }: PiecesProps) =>
  scenes.map((s) => (
    // eslint-disable-next-line @next/next/no-img-element -- small, and already the right format
    <img
      key={s}
      src={`/art/${art}/motion/${s}-${name}`}
      alt=""
      draggable={false}
      className="absolute inset-0 size-full transition-opacity duration-900"
      style={{ opacity: s === scene ? 1 : 0 }}
    />
  ));
