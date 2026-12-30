import { describe, expect, it } from "vitest";
import type { Note } from "@/domain/entities";
import type { Repository } from "@/domain/ports";

const note = (id: string, title = id): Note => ({
  id, title, body: "", pinned: false, createdAt: "2026-12-29", updatedAt: "2026-12-29",
});

/** What any storage must satisfy. Pass yours through it when you add one. */
export function testRepositoryContract(name: string, create: () => Repository<Note>) {
  describe(`storage contract: ${name}`, () => {
    it("starts empty", async () => {
      expect(await create().list()).toEqual([]);
    });
    it("creates and replaces by id", async () => {
      const repository = create();
      await repository.save(note("a"));
      await repository.save(note("b"));
      await repository.save(note("a", "new"));
      const items = await repository.list();
      expect(items).toHaveLength(2);
      expect(items.find((i) => i.id === "a")?.title).toBe("new");
    });
    it("removes, and doesn't fail if it doesn't exist", async () => {
      const repository = create();
      await repository.save(note("a"));
      await repository.remove("a");
      await repository.remove("a");
      expect(await repository.list()).toEqual([]);
    });
    it("replaces everything", async () => {
      const repository = create();
      await repository.save(note("a"));
      await repository.replaceAll([note("b"), note("c")]);
      expect((await repository.list()).map((i) => i.id).sort()).toEqual(["b", "c"]);
    });
    it("changing what was read doesn't change what is stored", async () => {
      const repository = create();
      await repository.save(note("a"));
      (await repository.list())[0].title = "changed";
      expect((await repository.list())[0].title).toBe("a");
    });
  });
}
