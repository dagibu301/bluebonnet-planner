import type { PlannerRepositories } from "@/domain/ports";
import { createLocalStorageRepositories } from "./local-storage";

/**
 * The only place that decides where the data is stored.
 *
 * To change it: implement PlannerRepositories in another folder (for example
 * infrastructure/supabase) and return it here. The rest of the app won't notice.
 */
export function createRepositories(): PlannerRepositories {
  return createLocalStorageRepositories(window.localStorage);
}
