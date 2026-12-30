import type { z } from "zod";
import { StorageError } from "@/domain/ports";

/**
 * Formato en disco: { version, data }. Al cambiar la forma de los datos, sube
 * SCHEMA_VERSION y agrega el paso en MIGRATIONS.
 */
export const SCHEMA_VERSION = 1;
const PREFIX = "planner";
/** Nombre con el que se guardó la primera versión. */
const OLD_PREFIX = "remanso";

/** MIGRATIONS[n] convierte datos de la versión n a la n + 1. */
const MIGRATIONS: Record<number, (collection: string, data: unknown) => unknown> = {};

export const keyFor = (collection: string) => `${PREFIX}:${collection}`;
export const rescueKeyFor = (collection: string) => `${PREFIX}:rescate:${collection}`;

/** Pasa los datos guardados con el nombre anterior. No toca nada que ya exista con el nuevo. */
export function adoptOldKeys(storage: Storage) {
  const old = Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(
    (key) => key?.startsWith(`${OLD_PREFIX}:`) ?? false,
  ) as string[];
  for (const key of old) {
    const next = PREFIX + key.slice(OLD_PREFIX.length);
    const value = storage.getItem(key);
    if (value === null) continue;
    try {
      if (storage.getItem(next) === null) storage.setItem(next, value);
      storage.removeItem(key);
    } catch (cause) {
      throw new StorageError("full", { cause });
    }
  }
}

/** Lo ilegible se aparta en vez de perderse con el siguiente guardado. */
function rescue(storage: Storage, collection: string, raw: string) {
  console.error(`Datos ilegibles en "${collection}". Copia en ${rescueKeyFor(collection)}.`);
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
  // Se mezcla con los valores por defecto para que un ajuste nuevo no invalide los viejos.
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
