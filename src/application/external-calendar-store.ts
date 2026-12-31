import type { DateKey } from "@/domain/entities";
import {
  ConnectionExpired,
  type ConnectionStatus,
  type ExternalCalendar,
  type ExternalCalendarSource,
  type ExternalEvent,
} from "@/domain/external-calendar";

/** How often to check for changes while the app is visible. */
export const SYNC_EVERY = 2 * 60_000;
/** When returning to the tab or changing month, anything fresher than this is not requested again. */
const FRESH_FOR = 30_000;

export interface ExternalState {
  status: ConnectionStatus | "loading";
  calendars: ExternalCalendar[];
  /** Events by "from|to" range. In memory only: they are not stored in the browser. */
  ranges: Readonly<Record<string, readonly ExternalEvent[]>>;
  syncing: boolean;
  syncedAt: number | null;
  /** The service couldn't be reached last time; the previous events are still shown. */
  offline: boolean;
  /** Calendars that failed while the others responded. */
  failed: string[];
}

const initial: ExternalState = {
  status: "loading", calendars: [], ranges: {}, syncing: false, syncedAt: null, offline: false, failed: [],
};
const nothing = { calendars: [], ranges: {}, syncing: false, syncedAt: null, offline: false, failed: [] };

/** The ones shown: those chosen or, if nothing was chosen, those visible in their service. */
export const activeCalendars = (calendars: readonly ExternalCalendar[], chosen: readonly string[] | null) =>
  calendars.filter((c) => (chosen ? chosen.includes(c.id) : c.shown)).map((c) => c.id);

export type ExternalCalendarStore = ReturnType<typeof createExternalCalendarStore>;

export function createExternalCalendarStore(source: ExternalCalendarSource, now = () => Date.now()) {
  let state = initial;
  /** null = those visible in their service. */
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

  /** Requests the visible ranges. An old response never overwrites a newer one. */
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
      // With no response on open, the connection is unknown: try again on the next round.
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
    /** "Sync now": also picks up new or renamed calendars. */
    async sync() {
      if (state.status === "connected") set({ syncing: true });
      // What isn't visible will be requested again when it is opened.
      loadedAt.clear();
      await open();
      set({ syncing: false });
    },
    /** Automatic check. */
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
    /** The person went to change something there: on the way back, don't trust what was loaded. */
    expectChange() {
      loadedAt.clear();
    },
    /** Keeps a range up to date while it is on screen. */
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
