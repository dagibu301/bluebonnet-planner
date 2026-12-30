"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  Book,
  CalendarItem,
  Goal,
  Habit,
  HabitLog,
  Note,
  Settings,
} from "@/domain/entities";
import { DEFAULT_SETTINGS } from "@/domain/entities";
import type { DocumentRepository, PlannerRepositories, Repository } from "@/domain/ports";
import type { Backup } from "./backup";
import {
  createCollectionStore,
  loadingState,
  type CollectionState,
  type CollectionStore,
} from "./collection-store";

interface SettingsRow {
  id: "ajustes";
  value: Settings;
}

/** Los ajustes son un solo documento; así comparten la misma lógica que las listas. */
function asRepository(document: DocumentRepository<Settings>): Repository<SettingsRow> {
  return {
    list: async () => [{ id: "ajustes", value: await document.get() }],
    save: (row) => document.save(row.value),
    remove: async () => document.save(DEFAULT_SETTINGS),
    replaceAll: async ([row]) => document.save(row?.value ?? DEFAULT_SETTINGS),
    subscribe: document.subscribe,
  };
}

function createStores(repositories: PlannerRepositories, onError: (error: Error) => void) {
  return {
    habits: createCollectionStore<Habit>(repositories.habits, onError),
    habitLogs: createCollectionStore<HabitLog>(repositories.habitLogs, onError),
    calendar: createCollectionStore<CalendarItem>(repositories.calendar, onError),
    goals: createCollectionStore<Goal>(repositories.goals, onError),
    books: createCollectionStore<Book>(repositories.books, onError),
    notes: createCollectionStore<Note>(repositories.notes, onError),
    settings: createCollectionStore<SettingsRow>(asRepository(repositories.settings), onError),
  };
}
type Stores = ReturnType<typeof createStores>;

const StoresContext = createContext<Stores | null>(null);

function useStores(): Stores {
  const stores = useContext(StoresContext);
  if (!stores) throw new Error("Falta <PlannerProvider>.");
  return stores;
}

interface PlannerProviderProps {
  /** Tanto esta función como onError deben ser estables: si cambian, se vuelve a cargar. */
  createRepositories: () => PlannerRepositories;
  onError: (error: Error) => void;
  /** Lo que se ve mientras cargan los datos. También es lo que genera el servidor. */
  fallback: ReactNode;
  renderError: (error: Error, retry: () => void) => ReactNode;
  children: ReactNode;
}

export function PlannerProvider({
  createRepositories,
  onError,
  fallback,
  renderError,
  children,
}: PlannerProviderProps) {
  const [stores, setStores] = useState<Stores | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const open = useCallback(async () => {
    setError(null);
    try {
      const next = createStores(createRepositories(), onError);
      const all = Object.values(next);
      await Promise.all(all.map((store) => store.load()));
      const failed = all.map((store) => store.getState().error).find(Boolean);
      if (failed) return setError(failed);
      setStores(next);
    } catch (cause) {
      setError(cause as Error);
    }
  }, [createRepositories, onError]);

  useEffect(() => {
    // Los datos viven en el navegador: solo se pueden abrir después de montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void open();
  }, [open]);

  if (error) return renderError(error, open);
  if (!stores) return fallback;
  return <StoresContext value={stores}>{children}</StoresContext>;
}

function useStore<T extends { id: string }>(store: CollectionStore<T>) {
  const state = useSyncExternalStore<CollectionState<T>>(
    store.subscribe,
    store.getState,
    () => loadingState,
  );
  return useMemo(
    () => ({
      items: state.items,
      save: store.save,
      update: store.update,
      remove: store.remove,
    }),
    [state.items, store],
  );
}

export const useHabitsData = () => useStore(useStores().habits);
export const useHabitLogsData = () => useStore(useStores().habitLogs);
export const useCalendarData = () => useStore(useStores().calendar);
export const useGoalsData = () => useStore(useStores().goals);
export const useBooksData = () => useStore(useStores().books);
export const useNotesData = () => useStore(useStores().notes);

export function useSettings() {
  const { items, update } = useStore(useStores().settings);
  const settings = items[0]?.value ?? DEFAULT_SETTINGS;
  const change = useCallback(
    (patch: Partial<Settings>) =>
      update("ajustes", (row) => ({ ...row, value: { ...row.value, ...patch } })),
    [update],
  );
  return [settings, change] as const;
}

export function useBackup() {
  const stores = useStores();
  return useMemo(
    () => ({
      create(): Backup {
        return {
          app: "planner",
          version: 1,
          exportedAt: new Date().toISOString(),
          habits: [...stores.habits.getState().items],
          habitLogs: [...stores.habitLogs.getState().items],
          calendar: [...stores.calendar.getState().items],
          goals: [...stores.goals.getState().items],
          books: [...stores.books.getState().items],
          notes: [...stores.notes.getState().items],
          settings: stores.settings.getState().items[0]?.value ?? DEFAULT_SETTINGS,
        };
      },
      async restore(backup: Backup) {
        await Promise.all([
          stores.habits.replaceAll(backup.habits),
          stores.habitLogs.replaceAll(backup.habitLogs),
          stores.calendar.replaceAll(backup.calendar),
          stores.goals.replaceAll(backup.goals),
          stores.books.replaceAll(backup.books),
          stores.notes.replaceAll(backup.notes),
          stores.settings.replaceAll([{ id: "ajustes", value: backup.settings }]),
        ]);
      },
    }),
    [stores],
  );
}
