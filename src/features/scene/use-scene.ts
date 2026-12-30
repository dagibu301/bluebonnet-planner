import { useSettings } from "@/application/planner-provider";
import { useNow } from "@/application/use-now";
import { sceneForHour } from "@/domain/dates";
import type { Scene } from "@/domain/entities";

/** The time of day on screen: the chosen one, or whatever the clock says. */
export function useScene(): Scene {
  const now = useNow();
  const [settings] = useSettings();
  return settings.scene === "auto" ? sceneForHour(now.getHours()) : settings.scene;
}
