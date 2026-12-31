"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { DateKey } from "@/domain/entities";
import { externalEntries, type ExternalCalendarSource } from "@/domain/external-calendar";
import type { CalendarEntry } from "@/domain/repeat";
import { activeCalendars, createExternalCalendarStore, SYNC_EVERY, type ExternalCalendarStore } from "./external-calendar-store";
import { useSettings } from "./planner-provider";

const ExternalContext = createContext<{ store: ExternalCalendarStore; source: ExternalCalendarSource } | null>(null);

/** Keeps external events up to date while the app is visible. */
export function ExternalCalendarProvider({ source, children }: { source: ExternalCalendarSource; children: ReactNode }) {
  const [store] = useState(() => createExternalCalendarStore(source));
  const [{ googleCalendars }] = useSettings();

  useEffect(() => store.choose(googleCalendars), [store, googleCalendars]);
  useEffect(() => {
    void store.open();
    const refresh = () => {
      if (document.visibilityState === "visible") void store.refresh();
    };
    const timer = setInterval(refresh, SYNC_EVERY);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [store]);

  const value = useMemo(() => ({ store, source }), [store, source]);
  return <ExternalContext value={value}>{children}</ExternalContext>;
}

export function useExternalCalendar() {
  const context = useContext(ExternalContext);
  if (!context) throw new Error("Falta <ExternalCalendarProvider>.");
  const { store, source } = context;
  const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);
  const [{ googleCalendars }] = useSettings();
  const active = activeCalendars(state.calendars, googleCalendars);
  return {
    ...state,
    active,
    connectUrl: source.connectUrl,
    newEventUrl: source.newEventUrl,
    expectChange: store.expectChange,
    sync: store.sync,
    disconnect: store.disconnect,
  };
}

/** External events between two dates, ready to be drawn next to the tasks. */
export function useExternalEntries(from: DateKey, to: DateKey): CalendarEntry[] {
  const context = useContext(ExternalContext);
  const { ranges, calendars } = useExternalCalendar();
  const store = context?.store;
  useEffect(() => store?.watch(from, to), [store, from, to]);
  const events = ranges[`${from}|${to}`];
  return useMemo(() => (events ? externalEntries(events, calendars, from, to) : []), [events, calendars, from, to]);
}
