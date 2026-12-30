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
 * Storage contracts. The app only knows these interfaces.
 *
 * Everything is async on purpose, even though localStorage doesn't need it: that way an API,
 * Supabase or IndexedDB can be plugged in without touching a single screen.
 */
export interface Repository<T extends { id: string }> {
  list(): Promise<T[]>;
  /** Creates or replaces, by id. */
  save(entity: T): Promise<void>;
  /** Doesn't fail if the id doesn't exist. */
  remove(id: string): Promise<void>;
  replaceAll(entities: T[]): Promise<void>;
  /** Notifies when the data changes outside this tab. Returns how to unsubscribe. */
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
  | "unreadable" /* the browser won't allow reading */
  | "full" /* out of space, or saving is blocked */
  | "newer" /* data from a newer version */
  | "rescue"; /* there is damaged data and no room to set it aside */

/** Says what happened with a code; the interface provides the text in the chosen language. */
export class StorageError extends Error {
  constructor(
    readonly problem: StorageProblem,
    options?: ErrorOptions,
  ) {
    super(problem, options);
    this.name = "StorageError";
  }
}
