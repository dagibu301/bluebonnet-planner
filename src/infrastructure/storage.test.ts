import { describe, expect, it, vi } from "vitest";
import { createCollectionStore } from "@/application/collection-store";
import { noteSchema, type Note } from "@/domain/entities";
import { createLocalStorageRepository } from "./local-storage";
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
const local = (storage: Storage) => createLocalStorageRepository(storage, "notas", noteSchema);
const note = (id: string, title = id): Note => ({
  id, title, body: "", pinned: false, createdAt: "", updatedAt: "",
});

testRepositoryContract("memoria", () => createMemoryRepository<Note>());
testRepositoryContract("localStorage", () => local(fakeStorage()));

describe("nombre anterior", () => {
  it("conserva lo guardado con el nombre viejo sin pisar lo nuevo", async () => {
    const storage = fakeStorage();
    storage.setItem("remanso:notas", JSON.stringify({ version: 1, data: [note("vieja")] }));
    storage.setItem("remanso:libros", "viejo");
    storage.setItem(keyFor("libros"), "nuevo");
    adoptOldKeys(storage);
    expect((await local(storage).list()).map((n) => n.id)).toEqual(["vieja"]);
    expect(storage.getItem(keyFor("libros"))).toBe("nuevo");
    expect(storage.getItem("remanso:notas")).toBeNull();
  });
});

describe("datos dañados", () => {
  it("aparta lo ilegible y conserva lo bueno", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const storage = fakeStorage();
    const raw = JSON.stringify({ version: 1, data: [note("a"), { id: "rota" }] });
    storage.setItem(keyFor("notas"), raw);
    expect((await local(storage).list()).map((n) => n.id)).toEqual(["a"]);
    expect(storage.getItem(rescueKeyFor("notas"))).toBe(raw);
  });
  it("no toca datos de una versión más nueva", async () => {
    const storage = fakeStorage();
    const raw = JSON.stringify({ version: 99, data: [] });
    storage.setItem(keyFor("notas"), raw);
    await expect(local(storage).save(note("a"))).rejects.toMatchObject({ problem: "newer" });
    expect(storage.getItem(keyFor("notas"))).toBe(raw);
  });
});

describe("copia en memoria", () => {
  const flush = () => new Promise((resolve) => setTimeout(resolve, 10));

  it("dos cambios seguidos se suman", async () => {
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

  it("si falla un guardado, avisa y vuelve a lo guardado", async () => {
    const repository = createMemoryRepository<Note>([note("a", "bueno")]);
    const save = repository.save;
    let fail = true;
    repository.save = async (entity) => {
      if (fail) {
        fail = false;
        throw new Error("sin espacio");
      }
      return save(entity);
    };
    const onError = vi.fn();
    const store = createCollectionStore(repository, onError);
    await store.load();
    store.update("a", (n) => ({ ...n, title: "perdido" }));
    store.save(note("b"));
    await flush();
    expect(onError).toHaveBeenCalledOnce();
    expect(store.getState().items.map((n) => n.title)).toEqual(["bueno", "b"]);
  });
});
