import { useSettings } from "@/application/planner-provider";
import { cx } from "@/components/ui";
import type { Species } from "@/domain/entities";
import { plantImage } from "./art";

/** Each style gives these their own values in globals.css. */
export const SPECIES_INFO: Record<Species, { color: string; petal: string }> = {
  bluebonnet: { color: "var(--bluebonnet)", petal: "var(--bluebonnet-petal)" },
  paintbrush: { color: "var(--paintbrush)", petal: "var(--paintbrush-petal)" },
  sunflower: { color: "var(--sunflower)", petal: "var(--sunflower-petal)" },
  coneflower: { color: "var(--coneflower)", petal: "var(--coneflower-petal)" },
  primrose: { color: "var(--primrose)", petal: "var(--primrose-petal)" },
  pricklyPear: { color: "var(--prickly-pear)", petal: "var(--prickly-pear-petal)" },
};

/** 0 sprout, 1 young plant, 2 bud, 3 in bloom. It only blooms when the habit is done. */
export const plantStage = (progress: number) => (progress >= 1 ? 3 : progress >= 0.5 ? 2 : progress > 0 ? 1 : 0);

interface PlantProps {
  species: Species;
  /** 0 = not started, 1 = done. */
  progress: number;
  className?: string;
}

export function Plant({ species, progress, className }: PlantProps) {
  const [{ artStyle }] = useSettings();
  const stage = plantStage(progress);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small drawing, already WebP
    <img
      key={stage}
      src={plantImage(artStyle, species, stage)}
      alt=""
      width={400}
      height={700}
      draggable={false}
      className={cx("w-auto origin-bottom select-none object-contain object-bottom", stage === 3 ? "animate-bloom" : "animate-grow", className)}
    />
  );
}
