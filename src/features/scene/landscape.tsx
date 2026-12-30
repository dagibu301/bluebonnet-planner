"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { SCENES, type Scene } from "@/domain/entities";
import type { Bloom } from "./garden";

/** Posición (%) y retraso de cada luciérnaga. Fijas, para que el dibujo sea siempre igual. */
const FIREFLIES: [number, number, number][] = [
  [8, 24, 0], [17, 31, 1.4], [26, 20, 2.6], [34, 28, 0.8], [43, 17, 3.2], [51, 30, 2], [58, 21, 1.1],
  [66, 33, 2.9], [73, 19, 0.4], [81, 27, 1.8], [90, 22, 3.5], [96, 30, 2.3],
];

/** En pantallas angostas se encuadra la casa; al atardecer, algo más a la derecha para que el sol no tape la fecha. */
const FRAMING: Partial<Record<Scene, CSSProperties>> = { atardecer: { "--framing": "76% 100%" } as CSSProperties };

/** Colinas del centro de Texas en cuatro momentos del día. Ilustraciones en public/art. */
export function Landscape({ scene, blooms }: { scene: Scene; blooms: Bloom[] }) {
  // Primero se descarga solo la escena visible; las demás, cuando el navegador queda libre.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!("requestIdleCallback" in window)) {
      const id = setTimeout(() => setReady(true), 1500);
      return () => clearTimeout(id);
    }
    const id = requestIdleCallback(() => setReady(true), { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }, []);

  const dark = scene === "noche" || scene === "atardecer";
  return (
    <div className="absolute inset-0 [--framing:66%_100%]" aria-hidden="true">
      {SCENES.filter((s) => ready || s === scene).map((s) => (
        // eslint-disable-next-line @next/next/no-img-element -- ya viene en dos tamaños y WebP
        <img
          key={s}
          src={`/art/${s}-1600.webp`}
          srcSet={`/art/${s}-1600.webp 1600w, /art/${s}-2400.webp 2400w`}
          sizes="max(100vw, 160vh)"
          alt=""
          draggable={false}
          fetchPriority={s === scene ? "high" : "low"}
          className="absolute inset-0 size-full object-cover object-(--framing) transition-opacity duration-900 select-none"
          style={{ opacity: s === scene ? 1 : 0, ...FRAMING[s] }}
        />
      ))}
      {/* El campo empieza verde. Cada hábito cumplido abre las flores de su especie desde su planta. */}
      {SCENES.filter((s) => ready || s === scene).map((s) => (
        <div key={s} className="absolute inset-0 transition-opacity duration-900" style={{ opacity: s === scene ? 1 : 0, ...FRAMING[s] }}>
          {blooms.map(({ species, from, open }) => (
            // eslint-disable-next-line @next/next/no-img-element -- ya viene en dos tamaños y WebP
            <img
              key={species}
              src={`/art/bloom/${s}-${species}-1600.webp`}
              srcSet={`/art/bloom/${s}-${species}-1600.webp 1600w, /art/bloom/${s}-${species}-2400.webp 2400w`}
              sizes="max(100vw, 160vh)"
              alt=""
              draggable={false}
              data-open={open}
              className="bloom-field absolute inset-0 size-full object-cover object-(--framing) select-none"
              style={{ "--from": from } as CSSProperties}
            />
          ))}
        </div>
      ))}
      <div className="absolute inset-0 transition-opacity duration-900" style={{ opacity: dark ? 1 : 0 }}>
        {FIREFLIES.map(([left, bottom, delay]) => (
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
