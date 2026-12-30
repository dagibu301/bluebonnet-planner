import type { ArtStyle, Scene, Species } from "@/domain/entities";

interface Art {
  /** Folder in public/art. Every style has the same files inside. */
  folder: string;
  /** Widths in pixels each scenery image is available in. */
  widths: number[];
  /** Where narrow screens frame the scenery, when a time of day needs its own spot. */
  framing?: Partial<Record<Scene, string>>;
}

export const ART: Record<ArtStyle, Art> = {
  softLight: { folder: "soft-light", widths: [1600, 2400, 3200] },
  // At sunset, a bit further right so the sun doesn't cover the date.
  paintedMeadow: { folder: "painted-meadow", widths: [1600, 2400], framing: { sunset: "76% 100%" } },
  // Narrow screens show the open sky over the train, so the title stays readable.
  gridCity: {
    folder: "grid-city",
    widths: [2400, 3600],
    framing: { sunrise: "17% 100%", day: "17% 100%", sunset: "17% 100%", night: "17% 100%" },
  },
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
