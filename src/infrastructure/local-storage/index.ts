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

/** El evento "storage" solo llega a las otras pestañas, justo lo que pide el contrato. */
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
  // Cada operación vuelve a leer, para no pisar lo que haya escrito otra pestaña.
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
    habits: createLocalStorageRepository(storage, "habitos", habitSchema),
    habitLogs: createLocalStorageRepository(storage, "registros", habitLogSchema),
    calendar: createLocalStorageRepository(storage, "calendario", calendarItemSchema),
    goals: createLocalStorageRepository(storage, "metas", goalSchema),
    books: createLocalStorageRepository(storage, "libros", bookSchema),
    notes: createLocalStorageRepository(storage, "notas", noteSchema),
    settings: createLocalStorageDocument(storage, "ajustes", settingsSchema, DEFAULT_SETTINGS),
  };
}
