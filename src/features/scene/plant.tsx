import { cx } from "@/components/ui";
import type { Species } from "@/domain/entities";

export const SPECIES_INFO: Record<Species, { color: string; petal: string }> = {
  lupino: { color: "#5468cf", petal: "#8b9bf7" },
  pincel: { color: "#ec5b35", petal: "#ff8a5c" },
  girasol: { color: "#f2b32a", petal: "#ffd451" },
  equinacea: { color: "#c25fae", petal: "#e58ad3" },
  primavera: { color: "#f093b0", petal: "#ffb3cb" },
  nopal: { color: "#6aa956", petal: "#ffc94a" },
};

/** 0 brote, 1 planta joven, 2 botón, 3 en flor. Solo florece al completar el hábito. */
export const plantStage = (progress: number) => (progress >= 1 ? 3 : progress >= 0.5 ? 2 : progress > 0 ? 1 : 0);

interface PlantProps {
  species: Species;
  /** 0 = sin empezar, 1 = hecho. */
  progress: number;
  className?: string;
}

export function Plant({ species, progress, className }: PlantProps) {
  const stage = plantStage(progress);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- dibujo pequeño que ya viene en WebP
    <img
      key={stage}
      src={`/art/plants/${species}-${stage}.webp`}
      alt=""
      width={400}
      height={700}
      draggable={false}
      className={cx("w-auto origin-bottom select-none object-contain object-bottom", stage === 3 ? "animate-bloom" : "animate-grow", className)}
    />
  );
}
