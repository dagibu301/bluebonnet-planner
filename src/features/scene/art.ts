import type { ArtStyle, Scene, Species } from "@/domain/entities";

interface Art {
  /** Folder in public/art. Every style has the same files inside. */
  folder: string;
  /** Widths in pixels each scenery image is available in. */
  widths: number[];
  /** Where narrow screens frame the scenery: one spot, or one for some times of day. */
  framing?: string | Partial<Record<Scene, string>>;
}

export const ART: Record<ArtStyle, Art> = {
  softLight: { folder: "soft-light", widths: [1600, 2400, 3200] },
  // At sunset, a bit further right so the sun doesn't cover the date.
  paintedMeadow: { folder: "painted-meadow", widths: [1600, 2400], framing: { sunset: "76% 100%" } },
  // Narrow screens show the open sky over the train, so the title stays readable.
  gridCity: { folder: "grid-city", widths: [2400, 3600], framing: "17% 100%" },
  // Same here: further right, the sun or the moon would be behind it.
  paperValley: { folder: "paper-valley", widths: [1600, 2400, 3200], framing: "23% 100%" },
  deepReef: { folder: "deep-reef", widths: [1600, 2400, 3200], framing: "27% 100%" },
  littleCosmos: { folder: "little-cosmos", widths: [1600, 2400, 3200], framing: "17% 100%" },
  lanternAlley: { folder: "lantern-alley", widths: [1600, 2400, 3200], framing: "28% 100%" },
  gionStreet: { folder: "gion-street", widths: [1600, 2400, 3200], framing: "38% 100%" },
};

export const framingFor = (style: ArtStyle, scene: Scene) => {
  const { framing } = ART[style];
  return typeof framing === "string" ? framing : framing?.[scene];
};

const responsive = (path: string, widths: number[]) => ({
  src: `${path}-${widths[0]}.webp`,
  srcSet: widths.map((width) => `${path}-${width}.webp ${width}w`).join(", "),
});

export const sceneImage = (style: ArtStyle, scene: Scene) =>
  responsive(`/art/${ART[style].folder}/${scene}`, ART[style].widths);

export const bloomImage = (style: ArtStyle, scene: Scene, species: Species) =>
  responsive(`/art/${ART[style].folder}/bloom/${scene}-${species}`, ART[style].widths);

export const plantImage = (style: ArtStyle, species: Species, stage: number) =>
  `/art/${ART[style].folder}/plants/${species}-${stage}.webp`;

/** The scenery with every habit done, with nothing personal on it. */
export const previewImage = (style: ArtStyle, scene: Scene) =>
  responsive(`/art/${ART[style].folder}/preview/${scene}`, [640, 1680]);
