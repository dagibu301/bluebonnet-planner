import { DEFAULT_SETTINGS } from "@/domain/entities";
import type { DocumentRepository, PlannerRepositories, Repository } from "@/domain/ports";

export function createMemoryRepository<T extends { id: string }>(initial: T[] = []): Repository<T> {
  let items = new Map(initial.map((item) => [item.id, structuredClone(item)]));
  return {
    async list() {
      return structuredClone([...items.values()]);
    },
    async save(entity) {
      items.set(entity.id, structuredClone(entity));
    },
    async remove(id) {
      items.delete(id);
    },
    async replaceAll(entities) {
      items = new Map(entities.map((item) => [item.id, structuredClone(item)]));
    },
    subscribe: () => () => {},
  };
}

function createMemoryDocument<T>(initial: T): DocumentRepository<T> {
  let value = structuredClone(initial);
  return {
    async get() {
      return structuredClone(value);
    },
    async save(next) {
      value = structuredClone(next);
    },
    subscribe: () => () => {},
  };
}

/** Keeps nothing after closing. Useful for tests and for a demo mode. */
export function createMemoryRepositories(): PlannerRepositories {
  return {
    habits: createMemoryRepository(),
    habitLogs: createMemoryRepository(),
    calendar: createMemoryRepository(),
    goals: createMemoryRepository(),
    books: createMemoryRepository(),
    notes: createMemoryRepository(),
    settings: createMemoryDocument(DEFAULT_SETTINGS),
  };
}
