import type {
  Book,
  CalendarItem,
  Goal,
  Habit,
  HabitLog,
  Note,
  Settings,
} from "./entities";

/**
 * Contratos de guardado. La app solo conoce estas interfaces.
 *
 * Todo es asíncrono a propósito, aunque localStorage no lo necesite: así una API,
 * Supabase o IndexedDB entran sin tocar ni una pantalla.
 */
export interface Repository<T extends { id: string }> {
  list(): Promise<T[]>;
  /** Crea o reemplaza según el id. */
  save(entity: T): Promise<void>;
  /** No falla si el id no existe. */
  remove(id: string): Promise<void>;
  replaceAll(entities: T[]): Promise<void>;
  /** Avisa cuando los datos cambian fuera de esta pestaña. Devuelve cómo cancelar. */
  subscribe(listener: () => void): () => void;
}

export interface DocumentRepository<T> {
  get(): Promise<T>;
  save(value: T): Promise<void>;
  subscribe(listener: () => void): () => void;
}

export interface PlannerRepositories {
  habits: Repository<Habit>;
  habitLogs: Repository<HabitLog>;
  calendar: Repository<CalendarItem>;
  goals: Repository<Goal>;
  books: Repository<Book>;
  notes: Repository<Note>;
  settings: DocumentRepository<Settings>;
}

export type StorageProblem =
  | "unreadable" /* el navegador no deja leer */
  | "full" /* sin espacio, o guardado bloqueado */
  | "newer" /* datos de una versión más nueva */
  | "rescue"; /* hay datos dañados y no caben apartados */

/** Dice qué pasó con un código; el texto lo pone la interfaz en el idioma elegido. */
export class StorageError extends Error {
  constructor(
    readonly problem: StorageProblem,
    options?: ErrorOptions,
  ) {
    super(problem, options);
    this.name = "StorageError";
  }
}
