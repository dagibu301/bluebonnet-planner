import { z } from "zod";
import {
  bookSchema,
  calendarItemSchema,
  DEFAULT_SETTINGS,
  goalSchema,
  habitLogSchema,
  habitSchema,
  noteSchema,
  settingsSchema,
} from "@/domain/entities";
import { upgradeFromV1 } from "@/domain/legacy";

export const backupSchema = z.object({
  app: z.literal("planner"),
  version: z.literal(2),
  exportedAt: z.string(),
  habits: z.array(habitSchema),
  habitLogs: z.array(habitLogSchema),
  calendar: z.array(calendarItemSchema),
  goals: z.array(goalSchema),
  books: z.array(bookSchema),
  notes: z.array(noteSchema),
  // Old backups have no language.
  settings: z.preprocess(
    (value) => ({ ...DEFAULT_SETTINGS, ...(value as object) }),
    settingsSchema,
  ),
});
export type Backup = z.infer<typeof backupSchema>;

/** Version 1 backups used other names for some values, and the oldest ones another app name. */
function upgradeBackup(backup: unknown): unknown {
  if (typeof backup !== "object" || backup === null || !("version" in backup) || backup.version !== 1) return backup;
  const collections = Object.entries(backup).map(([key, value]) => [key, upgradeFromV1(key, value)]);
  const app = "app" in backup && backup.app === "remanso" ? "planner" : "app" in backup ? backup.app : undefined;
  return { ...Object.fromEntries(collections), app, version: 2 };
}

export function parseBackup(text: string): Backup | null {
  try {
    const result = backupSchema.safeParse(upgradeBackup(JSON.parse(text)));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
