import { describe, expect, it, vi } from "vitest";
import { ConnectionExpired, type ExternalCalendarSource, type ExternalEvent } from "@/domain/external-calendar";
import { createExternalCalendarStore } from "./external-calendar-store";

const calendars = [
  { id: "a", name: "A", color: "#111111", shown: true },
  { id: "b", name: "B", color: "#222222", shown: false },
];
const ev = (id: string): ExternalEvent => ({
  id, calendarId: "a", title: id, location: "", url: "", allDay: true, start: "2027-01-05", end: "2027-01-06",
});
function setup(patch: Partial<ExternalCalendarSource> = {}) {
  let time = 1_000_000;
  const events = vi.fn<ExternalCalendarSource["events"]>(async () => ({ events: [ev("1")], failed: [] }));
  const source: ExternalCalendarSource = {
    connectUrl: "/",
    newEventUrl: () => "", connection: async () => ({ status: "connected", calendars }), events, disconnect: async () => {}, ...patch,
  };
  return { store: createExternalCalendarStore(source, () => time), events, pass: (ms: number) => (time += ms) };
}
const RANGE = "2027-01-01|2027-01-31";
const watch = (store: ReturnType<typeof setup>["store"]) => store.watch("2027-01-01", "2027-01-31");

describe("syncing", () => {
  it("requests what is on screen, from the visible calendars", async () => {
    const { store, events } = setup();
    watch(store);
    await store.open();
    expect(events).toHaveBeenCalledExactlyOnceWith(["a"], "2027-01-01", "2027-01-31");
    expect(store.getState().ranges[RANGE]).toHaveLength(1);
  });
  it("respects the chosen calendars, even none", async () => {
    const { store, events } = setup();
    watch(store);
    store.choose(["b"]);
    await store.open();
    expect(events).toHaveBeenLastCalledWith(["b"], "2027-01-01", "2027-01-31");
    store.choose([]);
    await vi.waitFor(() => expect(store.getState().ranges[RANGE]).toEqual([]));
    expect(events).toHaveBeenCalledTimes(1);
  });
  it("the automatic check doesn't repeat what was just fetched", async () => {
    const { store, events, pass } = setup();
    watch(store);
    await store.open();
    await store.refresh();
    expect(events).toHaveBeenCalledTimes(1);
    pass(120_000);
    await store.refresh();
    expect(events).toHaveBeenCalledTimes(2);
  });
  it("stops requesting what is no longer visible", async () => {
    const { store, events, pass } = setup();
    const stop = watch(store);
    await store.open();
    stop();
    pass(120_000);
    await store.refresh();
    expect(events).toHaveBeenCalledTimes(1);
  });
  it("offline, keeps the previous events and then recovers", async () => {
    const { store, events, pass } = setup();
    watch(store);
    await store.open();
    events.mockRejectedValueOnce(new Error("offline"));
    pass(120_000);
    await store.refresh();
    expect(store.getState()).toMatchObject({ offline: true, status: "connected", syncing: false });
    expect(store.getState().ranges[RANGE]).toHaveLength(1);
    await store.refresh();
    expect(store.getState().offline).toBe(false);
  });
  it("when the grant expires, removes the events and asks to reconnect", async () => {
    const { store, events, pass } = setup();
    watch(store);
    await store.open();
    events.mockRejectedValueOnce(new ConnectionExpired());
    pass(120_000);
    await store.refresh();
    expect(store.getState()).toMatchObject({ status: "expired", ranges: {}, calendars: [] });
  });
  it("a slow response doesn't overwrite a newer one", async () => {
    const { store, events } = setup();
    let slow: (result: Awaited<ReturnType<ExternalCalendarSource["events"]>>) => void = () => {};
    events.mockImplementationOnce(() => new Promise((resolve) => (slow = resolve)));
    watch(store);
    const first = store.open();
    await vi.waitFor(() => expect(events).toHaveBeenCalledTimes(1));
    store.choose(["a", "b"]);
    await vi.waitFor(() => expect(store.getState().ranges[RANGE]).toHaveLength(1));
    slow({ events: [ev("old"), ev("old2")], failed: [] });
    await first;
    expect(store.getState().ranges[RANGE]).toHaveLength(1);
  });
  it("nothing is left after disconnecting", async () => {
    const { store } = setup();
    watch(store);
    await store.open();
    await store.disconnect();
    expect(store.getState()).toMatchObject({ status: "disconnected", ranges: {}, calendars: [] });
  });
});
