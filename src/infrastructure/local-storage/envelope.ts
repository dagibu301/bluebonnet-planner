import type { z } from "zod";
import { upgradeFromV1 } from "@/domain/legacy";
import { StorageError } from "@/domain/ports";

/**
 * On-disk format: { version, data }. When the shape of the data changes, bump
 * SCHEMA_VERSION and add the step to MIGRATIONS.
 */
export const SCHEMA_VERSION = 2;
const PREFIX = "planner";

/** MIGRATIONS[n] converts data from version n to n + 1. */
const MIGRATIONS: Record<number, (collection: string, data: unknown) => unknown> = { 1: upgradeFromV1 };

export const keyFor = (collection: string) => `${PREFIX}:${collection}`;
export const rescueKeyFor = (collection: string) => `${PREFIX}:rescue:${collection}`;

/** Prefixes used by the first versions, newest first: if both exist, the newest one wins. */
const OLD_PREFIXES = ["planner", "remanso"];
/** Names the first versions gave to each collection. */
const OLD_COLLECTIONS = {
  habitos: "habits",
  registros: "habitLogs",
  calendario: "calendar",
  metas: "goals",
  libros: "books",
  notas: "notes",
  ajustes: "settings",
};

/** Moves data saved under old keys to the current ones. Never touches a current key that already exists. */
export function adoptOldKeys(storage: Storage) {
  const move = (from: string, to: string) => {
    const value = storage.getItem(from);
    if (value === null || storage.getItem(to) !== null) return;
    try {
      storage.setItem(to, value);
      storage.removeItem(from);
    } catch (cause) {
      throw new StorageError("full", { cause });
    }
  };
  for (const prefix of OLD_PREFIXES) {
    for (const [old, collection] of Object.entries(OLD_COLLECTIONS)) {
      move(`${prefix}:${old}`, keyFor(collection));
      move(`${prefix}:rescate:${old}`, rescueKeyFor(collection));
    }
  }
}

/** Unreadable data is set aside instead of being lost on the next save. */
function rescue(storage: Storage, collection: string, raw: string) {
  console.error(`Unreadable data in "${collection}". Copy kept in ${rescueKeyFor(collection)}.`);
  try {
    storage.setItem(rescueKeyFor(collection), raw);
  } catch (cause) {
    throw new StorageError("rescue", { cause });
  }
}

function readData(storage: Storage, collection: string): { raw: string; data: unknown } | null {
  let raw: string | null;
  try {
    raw = storage.getItem(keyFor(collection));
  } catch (cause) {
    throw new StorageError("unreadable", { cause });
  }
  if (raw === null) return null;

  let envelope: { version?: unknown; data?: unknown } | null;
  try {
    envelope = JSON.parse(raw);
  } catch {
    envelope = null;
  }
  if (!envelope || typeof envelope.version !== "number") {
    rescue(storage, collection, raw);
    return null;
  }
  if (envelope.version > SCHEMA_VERSION) {
    throw new StorageError("newer");
  }
  let data = envelope.data;
  for (let v = envelope.version; v < SCHEMA_VERSION; v++) {
    data = MIGRATIONS[v]?.(collection, data) ?? data;
  }
  return { raw, data };
}

export function readList<T>(storage: Storage, collection: string, schema: z.ZodType<T>): T[] {
  const found = readData(storage, collection);
  if (!found) return [];
  if (!Array.isArray(found.data)) {
    rescue(storage, collection, found.raw);
    return [];
  }
  const parsed = found.data.map((item) => schema.safeParse(item));
  if (parsed.some((p) => !p.success)) rescue(storage, collection, found.raw);
  return parsed.flatMap((p) => (p.success ? [p.data] : []));
}

export function readDocument<T extends object>(
  storage: Storage,
  collection: string,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  const found = readData(storage, collection);
  if (!found) return fallback;
  // Merged with the defaults so a new setting doesn't invalidate the old ones.
  const parsed = schema.safeParse({ ...fallback, ...(found.data as object) });
  if (parsed.success) return parsed.data;
  rescue(storage, collection, found.raw);
  return fallback;
}

export function write(storage: Storage, collection: string, data: unknown) {
  try {
    storage.setItem(keyFor(collection), JSON.stringify({ version: SCHEMA_VERSION, data }));
  } catch (cause) {
    throw new StorageError("full", { cause });
  }
}
