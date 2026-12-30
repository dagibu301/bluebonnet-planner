import type { Repository } from "@/domain/ports";

export interface CollectionState<T> {
  status: "loading" | "ready" | "error";
  items: readonly T[];
  error: Error | null;
}

export interface CollectionStore<T extends { id: string }> {
  getState(): CollectionState<T>;
  subscribe(listener: () => void): () => void;
  load(): Promise<void>;
  save(entity: T): void;
  /** Always starts from the latest value, so two quick clicks don't overwrite each other. */
  update(id: string, change: (current: T) => T): void;
  remove(id: string): void;
  replaceAll(entities: T[]): Promise<void>;
}

export const loadingState: CollectionState<never> = { status: "loading", items: [], error: null };

/**
 * In-memory copy of a repository. The screen changes instantly and saving
 * follows behind, in order. If a save fails, it is reported and the stored state is restored.
 */
export function createCollectionStore<T extends { id: string }>(
  repository: Repository<T>,
  onError: (error: Error) => void,
): CollectionStore<T> {
  let state: CollectionState<T> = loadingState;
  let queue: Promise<unknown> = Promise.resolve();
  let pending = 0;
  let stale = false;
  const listeners = new Set<() => void>();

  const set = (next: CollectionState<T>) => {
    state = next;
    listeners.forEach((listener) => listener());
  };
  const setItems = (items: readonly T[]) => set({ status: "ready", items, error: null });

  const load = async () => {
    try {
      const items = await repository.list();
      // With saves in flight, what was read is already stale: read again once the queue is empty.
      if (pending > 0) stale = true;
      else setItems(items);
    } catch (cause) {
      set({ ...state, status: "error", error: cause as Error });
    }
  };

  const enqueue = (operation: () => Promise<void>) => {
    pending++;
    const run = queue.then(operation);
    queue = run
      .catch((cause) => {
        stale = true;
        onError(cause as Error);
      })
      .then(() => {
        pending--;
        if (pending > 0 || !stale) return;
        stale = false;
        return load();
      });
    return run;
  };

  const upsert = (entity: T) => {
    const exists = state.items.some((item) => item.id === entity.id);
    setItems(
      exists
        ? state.items.map((item) => (item.id === entity.id ? entity : item))
        : [...state.items, entity],
    );
    enqueue(() => repository.save(entity)).catch(() => {});
  };

  repository.subscribe(() => void load());

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    load,
    save: upsert,
    update(id, change) {
      const current = state.items.find((item) => item.id === id);
      if (current) upsert(change(current));
    },
    remove(id) {
      setItems(state.items.filter((item) => item.id !== id));
      enqueue(() => repository.remove(id)).catch(() => {});
    },
    replaceAll(entities) {
      setItems(entities);
      return enqueue(() => repository.replaceAll(entities));
    },
  };
}
