import type { PlannerRepositories } from "@/domain/ports";
import { createLocalStorageRepositories } from "./local-storage";

/**
 * El único lugar que decide dónde se guardan los datos.
 *
 * Para cambiarlo: implementa PlannerRepositories en otra carpeta (por ejemplo
 * infrastructure/supabase) y devuélvelo aquí. El resto de la app no se entera.
 */
export function createRepositories(): PlannerRepositories {
  return createLocalStorageRepositories(window.localStorage);
}
