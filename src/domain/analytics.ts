import type { ArtStyle, Language, Scene } from "./entities";

/**
 * Everything that is measured. Values are fixed words chosen here, never something a person wrote:
 * no names, titles, notes or event details.
 */
export interface UsageEvents {
  /** A control marked with data-track was clicked. */
  button_click: { button: string };
  /** The large preview of a style was opened. */
  style_previewed: { style: ArtStyle };
  style_chosen: { style: ArtStyle };
  scene_chosen: { scene: Scene | "auto" };
  language_chosen: { language: Language };
  item_created: { item: "habit" | "task" | "goal" | "book" | "note" };
  item_completed: { item: "habit" | "task" | "book" };
  google_connect_result: { result: string };
  onboarding_finished: Record<never, never>;
}

/** What describes each person's app right now, to count people and not only actions. */
export interface UsageProfile {
  art_style: ArtStyle;
  app_language: Language;
}

export interface UsageAnalytics {
  /** False when the app was built without an analytics service. */
  available: boolean;
  /** Nothing is loaded or sent until this is called with true. */
  allow(allowed: boolean): void;
  describe(profile: UsageProfile): void;
  page(path: string): void;
  track<E extends keyof UsageEvents>(event: E, details: UsageEvents[E]): void;
}
