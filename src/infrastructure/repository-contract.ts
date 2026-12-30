import { describe, expect, it } from "vitest";
import type { Note } from "@/domain/entities";
import type { Repository } from "@/domain/ports";

const note = (id: string, title = id): Note => ({
  id, title, body: "", pinned: false, createdAt: "2026-12-29", updatedAt: "2026-12-29",
});

/** Lo que cualquier forma de guardado debe cumplir. Pásale aquí la tuya cuando la agregues. */
export function testRepositoryContract(name: string, create: () => Repository<Note>) {
  describe(`contrato de guardado: ${name}`, () => {
    it("empieza vacío", async () => {
      expect(await create().list()).toEqual([]);
    });
    it("crea y reemplaza por id", async () => {
      const repository = create();
      await repository.save(note("a"));
      await repository.save(note("b"));
      await repository.save(note("a", "nuevo"));
      const items = await repository.list();
      expect(items).toHaveLength(2);
      expect(items.find((i) => i.id === "a")?.title).toBe("nuevo");
    });
    it("borra, y no falla si no existe", async () => {
      const repository = create();
      await repository.save(note("a"));
      await repository.remove("a");
      await repository.remove("a");
      expect(await repository.list()).toEqual([]);
    });
    it("reemplaza todo", async () => {
      const repository = create();
      await repository.save(note("a"));
      await repository.replaceAll([note("b"), note("c")]);
      expect((await repository.list()).map((i) => i.id).sort()).toEqual(["b", "c"]);
    });
    it("modificar lo leído no cambia lo guardado", async () => {
      const repository = create();
      await repository.save(note("a"));
      (await repository.list())[0].title = "cambiado";
      expect((await repository.list())[0].title).toBe("a");
    });
  });
}
