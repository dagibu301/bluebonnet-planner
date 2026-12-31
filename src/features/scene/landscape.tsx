"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { SCENES, type ArtStyle, type Scene } from "@/domain/entities";
import { bloomImage, framingFor, sceneImage } from "./art";
import type { Bloom } from "./garden";
import { MOTION } from "./motion";

/** Position (%) and delay of each firefly. Fixed, so the drawing is always the same. */
const FIREFLIES: [number, number, number][] = [
  [8, 24, 0], [17, 31, 1.4], [26, 20, 2.6], [34, 28, 0.8], [43, 17, 3.2], [51, 30, 2], [58, 21, 1.1],
  [66, 33, 2.9], [73, 19, 0.4], [81, 27, 1.8], [90, 22, 3.5], [96, 30, 2.3],
];

/** Enough where other things move too. */
const FEW_FIREFLIES = FIREFLIES.filter((_, i) => i % 3 === 1 || i === 11);

interface LandscapeProps {
  style: ArtStyle;
  scene: Scene;
  blooms: Bloom[];
  /** Whether the scenery moves by itself. Flowers open either way. */
  moving: boolean;
}

/** The scenery at four times of day, in the chosen style. Illustrations are in public/art. */
export function Landscape({ style, scene, blooms, moving }: LandscapeProps) {
  // Only the visible scene is downloaded first; the others, once the browser is idle.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!("requestIdleCallback" in window)) {
      const id = setTimeout(() => setReady(true), 1500);
      return () => clearTimeout(id);
    }
    const id = requestIdleCallback(() => setReady(true), { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }, []);

  // Narrow screens frame the house, unless the style asks for another spot.
  const framing = (s: Scene) => ({ "--framing": framingFor(style, s) }) as CSSProperties;
  const scenes = SCENES.filter((s) => ready || s === scene);
  const Motion = MOTION[style];
  const dark = scene === "night" || scene === "sunset";
  return (
    <div className="absolute inset-0 @container-size [--framing:66%]" data-still={!moving || undefined} aria-hidden="true">
      {scenes.map((s) => (
        // eslint-disable-next-line @next/next/no-img-element -- already responsive and WebP
        <img
          key={s}
          {...sceneImage(style, s)}
          sizes="max(100vw, 160vh)"
          alt=""
          draggable={false}
          fetchPriority={s === scene ? "high" : "low"}
          className="absolute inset-0 size-full object-cover object-[var(--framing)_100%] transition-opacity duration-900 select-none"
          style={{ opacity: s === scene ? 1 : 0, ...framing(s) }}
        />
      ))}
      {/* The field starts green. Each finished habit opens the flowers of its species, starting from its plant. */}
      {scenes.map((s) => (
        <div key={s} className="absolute inset-0 transition-opacity duration-900" style={{ opacity: s === scene ? 1 : 0, ...framing(s) }}>
          {blooms.map(({ species, from, open }) => (
            // eslint-disable-next-line @next/next/no-img-element -- already responsive and WebP
            <img
              key={species}
              {...bloomImage(style, s, species)}
              sizes="max(100vw, 160vh)"
              alt=""
              draggable={false}
              data-open={open}
              className="bloom-field absolute inset-0 size-full object-cover object-[var(--framing)_100%] select-none"
              style={{ "--from": from } as CSSProperties}
            />
          ))}
        </div>
      ))}
      {Motion && (
        <div className="scenery-motion" style={framing(scene)}>
          <Motion scene={scene} scenes={scenes} moving={moving} />
        </div>
      )}
      <div className="absolute inset-0 transition-opacity duration-900" style={{ opacity: dark ? 1 : 0 }}>
        {(Motion ? FEW_FIREFLIES : FIREFLIES).map(([left, bottom, delay]) => (
          <span
            key={left}
            className="firefly"
            style={{ left: `${left}%`, bottom: `${bottom}%`, "--delay": `${delay}s` } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
