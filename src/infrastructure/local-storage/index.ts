import type { z } from "zod";
import {
  bookSchema,
  calendarItemSchema,
  DEFAULT_SETTINGS,
  goalSchema,
  habitLogSchema,
  habitSchema,
  noteSchema,
  settingsSchema,
} from "@/domain/entities";
import type { DocumentRepository, PlannerRepositories, Repository } from "@/domain/ports";
import { adoptOldKeys, keyFor, readDocument, readList, write } from "./envelope";

/** The "storage" event only reaches the other tabs, exactly what the contract asks for. */
function subscribeTo(collection: string) {
  return (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === keyFor(collection)) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  };
}

export function createLocalStorageRepository<T extends { id: string }>(
  storage: Storage,
  collection: string,
  schema: z.ZodType<T>,
): Repository<T> {
  // Every operation reads again, so it doesn't overwrite what another tab wrote.
  const read = () => readList(storage, collection, schema);
  return {
    async list() {
      return read();
    },
    async save(entity) {
      const items = read();
      const index = items.findIndex((item) => item.id === entity.id);
      if (index === -1) items.push(entity);
      else items[index] = entity;
      write(storage, collection, items);
    },
    async remove(id) {
      write(storage, collection, read().filter((item) => item.id !== id));
    },
    async replaceAll(entities) {
      write(storage, collection, entities);
    },
    subscribe: subscribeTo(collection),
  };
}

function createLocalStorageDocument<T extends object>(
  storage: Storage,
  collection: string,
  schema: z.ZodType<T>,
  fallback: T,
): DocumentRepository<T> {
  return {
    async get() {
      return readDocument(storage, collection, schema, fallback);
    },
    async save(value) {
      write(storage, collection, value);
    },
    subscribe: subscribeTo(collection),
  };
}

export function createLocalStorageRepositories(storage: Storage): PlannerRepositories {
  adoptOldKeys(storage);
  return {
    habits: createLocalStorageRepository(storage, "habits", habitSchema),
    habitLogs: createLocalStorageRepository(storage, "habitLogs", habitLogSchema),
    calendar: createLocalStorageRepository(storage, "calendar", calendarItemSchema),
    goals: createLocalStorageRepository(storage, "goals", goalSchema),
    books: createLocalStorageRepository(storage, "books", bookSchema),
    notes: createLocalStorageRepository(storage, "notes", noteSchema),
    settings: createLocalStorageDocument(storage, "settings", settingsSchema, DEFAULT_SETTINGS),
  };
}
