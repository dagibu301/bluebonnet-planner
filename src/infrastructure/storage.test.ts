import { describe, expect, it, vi } from "vitest";
import { parseBackup } from "@/application/backup";
import { createCollectionStore } from "@/application/collection-store";
import { noteSchema, type Note } from "@/domain/entities";
import { createLocalStorageRepositories, createLocalStorageRepository } from "./local-storage";
import { adoptOldKeys, keyFor, rescueKeyFor } from "./local-storage/envelope";
import { createMemoryRepository } from "./memory";
import { testRepositoryContract } from "./repository-contract";

function fakeStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}
const local = (storage: Storage) => createLocalStorageRepository(storage, "notes", noteSchema);
const note = (id: string, title = id): Note => ({
  id, title, body: "", pinned: false, createdAt: "", updatedAt: "",
});

testRepositoryContract("memory", () => createMemoryRepository<Note>());
testRepositoryContract("localStorage", () => local(fakeStorage()));

describe("data from earlier versions", () => {
  const v1 = (data: unknown) => JSON.stringify({ version: 1, data });

  it("moves old keys without overwriting current ones", async () => {
    const storage = fakeStorage();
    storage.setItem("remanso:notas", v1([note("oldest")]));
    storage.setItem("planner:notas", v1([note("old")]));
    storage.setItem("planner:libros", "old");
    storage.setItem(keyFor("books"), "new");
    adoptOldKeys(storage);
    expect((await local(storage).list()).map((n) => n.id)).toEqual(["old"]);
    expect(storage.getItem(keyFor("books"))).toBe("new");
    expect(storage.getItem("planner:notas")).toBeNull();
  });

  it("opens every collection with its values renamed", async () => {
    const storage = fakeStorage();
    const day = "2026-12-30";
    storage.setItem("planner:habitos", v1([{ id: "h", name: "Read", species: "girasol", target: 1, unit: "", days: [1], archived: false, order: 0, createdOn: day }]));
    storage.setItem("planner:registros", v1([{ id: "l", habitId: "h", date: day, count: 1 }]));
    storage.setItem("planner:calendario", v1([{ id: "c", title: "rio", date: null, start: null, duration: 60, color: "rio", done: false, notes: "" }]));
    storage.setItem("planner:metas", v1([{ id: "g", title: "Goal", why: "", color: "verde", due: null, createdOn: day, measure: { kind: "steps", steps: [] } }]));
    storage.setItem("planner:libros", v1([{ id: "b", title: "X", author: "", pages: 10, page: 1, status: "leyendo", color: "coral", notes: "", finishedOn: null, addedOn: day }]));
    storage.setItem("planner:ajustes", v1({ name: "D", scene: "noche", calendarView: "semana", onboarded: true }));
    const repositories = createLocalStorageRepositories(storage);
    expect((await repositories.habits.list())[0].species).toBe("sunflower");
    expect(await repositories.habitLogs.list()).toHaveLength(1);
    expect((await repositories.calendar.list())[0]).toMatchObject({ title: "rio", color: "river" });
    expect((await repositories.goals.list())[0].color).toBe("green");
    expect((await repositories.books.list())[0]).toMatchObject({ status: "reading", color: "coral" });
    expect(await repositories.settings.get()).toMatchObject({ name: "D", scene: "night", calendarView: "week", artStyle: "softLight" });
  });

  it("restores version 1 backups", () => {
    const backup = parseBackup(JSON.stringify({
      app: "remanso", version: 1, exportedAt: "", habits: [], habitLogs: [], calendar: [], goals: [], books: [], notes: [],
      settings: { scene: "amanecer", calendarView: "mes" },
    }));
    expect(backup).toMatchObject({ app: "planner", version: 2, settings: { scene: "sunrise", calendarView: "month" } });
  });
});

describe("damaged data", () => {
  it("sets aside what is unreadable and keeps the rest", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const storage = fakeStorage();
    const raw = JSON.stringify({ version: 2, data: [note("a"), { id: "broken" }] });
    storage.setItem(keyFor("notes"), raw);
    expect((await local(storage).list()).map((n) => n.id)).toEqual(["a"]);
    expect(storage.getItem(rescueKeyFor("notes"))).toBe(raw);
  });
  it("doesn't touch data from a newer version", async () => {
    const storage = fakeStorage();
    const raw = JSON.stringify({ version: 99, data: [] });
    storage.setItem(keyFor("notes"), raw);
    await expect(local(storage).save(note("a"))).rejects.toMatchObject({ problem: "newer" });
    expect(storage.getItem(keyFor("notes"))).toBe(raw);
  });
});

describe("in-memory copy", () => {
  const flush = () => new Promise((resolve) => setTimeout(resolve, 10));

  it("two changes in a row add up", async () => {
    const repository = createMemoryRepository<Note>([note("a", "")]);
    const store = createCollectionStore(repository, () => {});
    await store.load();
    const add = (n: Note) => ({ ...n, title: `${n.title}x` });
    store.update("a", add);
    store.update("a", add);
    expect(store.getState().items[0].title).toBe("xx");
    await flush();
    expect((await repository.list())[0].title).toBe("xx");
  });

  it("when a save fails, reports it and restores the stored state", async () => {
    const repository = createMemoryRepository<Note>([note("a", "good")]);
    const save = repository.save;
    let fail = true;
    repository.save = async (entity) => {
      if (fail) {
        fail = false;
        throw new Error("out of space");
      }
      return save(entity);
    };
    const onError = vi.fn();
    const store = createCollectionStore(repository, onError);
    await store.load();
    store.update("a", (n) => ({ ...n, title: "lost" }));
    store.save(note("b"));
    await flush();
    expect(onError).toHaveBeenCalledOnce();
    expect(store.getState().items.map((n) => n.title)).toEqual(["good", "b"]);
  });
});
