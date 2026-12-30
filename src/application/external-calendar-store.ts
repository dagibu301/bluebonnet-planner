import type { DateKey } from "@/domain/entities";
import {
  ConnectionExpired,
  type ConnectionStatus,
  type ExternalCalendar,
  type ExternalCalendarSource,
  type ExternalEvent,
} from "@/domain/external-calendar";

/** Cada cuánto se pregunta por cambios con la app a la vista. */
export const SYNC_EVERY = 2 * 60_000;
/** Al volver a la pestaña o cambiar de mes, lo más reciente que esto no se pide otra vez. */
const FRESH_FOR = 30_000;

export interface ExternalState {
  status: ConnectionStatus | "loading";
  calendars: ExternalCalendar[];
  /** Eventos por rango "desde|hasta". Solo en memoria: no se guardan en el navegador. */
  ranges: Readonly<Record<string, readonly ExternalEvent[]>>;
  syncing: boolean;
  syncedAt: number | null;
  /** La última vez no se pudo hablar con el servicio; se sigue mostrando lo anterior. */
  offline: boolean;
  /** Calendarios que fallaron mientras los demás sí respondieron. */
  failed: string[];
}

const initial: ExternalState = {
  status: "loading", calendars: [], ranges: {}, syncing: false, syncedAt: null, offline: false, failed: [],
};
const nothing = { calendars: [], ranges: {}, syncing: false, syncedAt: null, offline: false, failed: [] };

/** Los que se muestran: los elegidos o, si no se ha elegido nada, los visibles en su servicio. */
export const activeCalendars = (calendars: readonly ExternalCalendar[], chosen: readonly string[] | null) =>
  calendars.filter((c) => (chosen ? chosen.includes(c.id) : c.shown)).map((c) => c.id);

export type ExternalCalendarStore = ReturnType<typeof createExternalCalendarStore>;

export function createExternalCalendarStore(source: ExternalCalendarSource, now = () => Date.now()) {
  let state = initial;
  /** null = los que estén visibles en su servicio. */
  let chosen: readonly string[] | null = null;
  const watching = new Map<string, number>();
  const loadedAt = new Map<string, number>();
  const listeners = new Set<() => void>();
  let round = 0;

  const set = (patch: Partial<ExternalState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  const forget = (status: ConnectionStatus) => {
    round++;
    loadedAt.clear();
    set({ ...nothing, status });
  };
  const fail = (error: unknown) => {
    if (error instanceof ConnectionExpired) forget("expired");
    else set({ syncing: false, offline: true });
  };

  /** Pide los rangos a la vista. Una respuesta vieja nunca pisa a una más nueva. */
  async function load(keys: string[]) {
    if (state.status !== "connected" || keys.length === 0) return;
    const mine = ++round;
    const ids = activeCalendars(state.calendars, chosen);
    set({ syncing: true });
    try {
      const results = await Promise.all(
        keys.map((key) => {
          const [from, to] = key.split("|");
          return ids.length ? source.events(ids, from, to) : { events: [], failed: [] };
        }),
      );
      if (mine !== round) return;
      keys.forEach((key) => loadedAt.set(key, now()));
      set({
        ranges: { ...state.ranges, ...Object.fromEntries(keys.map((key, i) => [key, results[i].events])) },
        failed: [...new Set(results.flatMap((r) => r.failed))],
        syncing: false,
        syncedAt: now(),
        offline: false,
      });
    } catch (error) {
      if (mine === round) fail(error);
    }
  }

  const stale = (key: string) => now() - (loadedAt.get(key) ?? 0) > FRESH_FOR;

  async function open() {
    try {
      const { status, calendars } = await source.connection();
      if (status !== "connected") return forget(status);
      set({ status, calendars, offline: false });
      await load([...watching.keys()]);
    } catch (error) {
      // Sin respuesta al abrir no se sabe si hay conexión: se vuelve a intentar en la próxima vuelta.
      if (state.status === "loading") set({ status: "loading", offline: true });
      else fail(error);
    }
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    open,
    /** "Sync now": también trae calendarios nuevos o renombrados. */
    async sync() {
      if (state.status === "connected") set({ syncing: true });
      // Lo que no está a la vista se pedirá de nuevo cuando se abra.
      loadedAt.clear();
      await open();
      set({ syncing: false });
    },
    /** Revisión automática. */
    async refresh() {
      if (state.status === "loading") return open();
      return load([...watching.keys()].filter(stale));
    },
    choose(ids: readonly string[] | null) {
      if (JSON.stringify(ids) === JSON.stringify(chosen)) return;
      chosen = ids;
      loadedAt.clear();
      void load([...watching.keys()]);
    },
    /** Mantiene al día un rango mientras esté en pantalla. */
    watch(from: DateKey, to: DateKey) {
      const key = `${from}|${to}`;
      watching.set(key, (watching.get(key) ?? 0) + 1);
      if (stale(key)) void load([key]);
      return () => {
        const left = (watching.get(key) ?? 1) - 1;
        if (left > 0) watching.set(key, left);
        else watching.delete(key);
      };
    },
    async disconnect() {
      await source.disconnect();
      forget("disconnected");
    },
  };
}
