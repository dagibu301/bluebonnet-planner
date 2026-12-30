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

export const backupSchema = z.object({
  app: z.enum(["planner", "remanso"]),
  version: z.literal(1),
  exportedAt: z.string(),
  habits: z.array(habitSchema),
  habitLogs: z.array(habitLogSchema),
  calendar: z.array(calendarItemSchema),
  goals: z.array(goalSchema),
  books: z.array(bookSchema),
  notes: z.array(noteSchema),
  // Las copias viejas no traen idioma.
  settings: z.preprocess(
    (value) => ({ ...DEFAULT_SETTINGS, ...(value as object) }),
    settingsSchema,
  ),
});
export type Backup = z.infer<typeof backupSchema>;

export function parseBackup(text: string): Backup | null {
  try {
    const result = backupSchema.safeParse(JSON.parse(text));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
