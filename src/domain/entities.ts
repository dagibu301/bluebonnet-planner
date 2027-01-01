import { z } from "zod";

/** Local date, "YYYY-MM-DD". Never stored in UTC: a habit belongs to your day. */
export const dateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export type DateKey = z.infer<typeof dateKeySchema>;

const id = z.string().min(1);

export const SPECIES = [
  "bluebonnet",
  "paintbrush",
  "sunflower",
  "coneflower",
  "primrose",
  "pricklyPear",
] as const;
export type Species = (typeof SPECIES)[number];

export const habitSchema = z.object({
  id,
  name: z.string().min(1),
  species: z.enum(SPECIES),
  /** How many times a day. 1 = done or not done. */
  target: z.number().int().min(1),
  unit: z.string(),
  /** Days it is due: 0 = Sunday … 6 = Saturday. */
  days: z.array(z.number().int().min(0).max(6)).min(1),
  /** Weekly target ("3 times a week", on any day). When set, `days` is ignored. */
  perWeek: z.number().int().min(1).max(7).nullable().default(null),
  archived: z.boolean(),
  order: z.number(),
  createdOn: dateKeySchema,
});
export type Habit = z.infer<typeof habitSchema>;

export const habitLogSchema = z.object({
  id,
  habitId: id,
  date: dateKeySchema,
  count: z.number().int().min(0),
});
export type HabitLog = z.infer<typeof habitLogSchema>;

export const COLORS = ["indigo", "coral", "amber", "mauve", "green", "river"] as const;
export type Color = (typeof COLORS)[number];

export const REPEATS = ["day", "week", "month", "year"] as const;
/** Rule of a repeating task. Only one task is stored; the occurrences are computed. */
export const repeatSchema = z.object({
  every: z.enum(REPEATS),
  interval: z.number().int().min(1),
  /** Weekly rules only: 0 = Sunday … 6 = Saturday. */
  days: z.array(z.number().int().min(0).max(6)),
  /** Last possible day, included. */
  until: dateKeySchema.nullable(),
  /** Days removed or moved on their own. */
  skip: z.array(dateKeySchema),
  /** Days already done. */
  done: z.array(dateKeySchema),
});
export type Repeat = z.infer<typeof repeatSchema>;

/**
 * Anything that can go on the calendar.
 * - No date: it is "unscheduled".
 * - Date but no time: all day.
 */
export const calendarItemSchema = z.object({
  id,
  title: z.string().min(1),
  date: dateKeySchema.nullable(),
  /** Minutes since midnight. */
  start: z.number().int().min(0).max(1439).nullable(),
  duration: z.number().int().min(15).max(1440),
  color: z.enum(COLORS),
  done: z.boolean(),
  notes: z.string(),
  /** If it repeats, `date` is the first day and completions are tracked in the rule. */
  repeat: repeatSchema.nullable().default(null),
});
export type CalendarItem = z.infer<typeof calendarItemSchema>;

export const goalStepSchema = z.object({ id, title: z.string(), done: z.boolean() });

export const goalSchema = z.object({
  id,
  title: z.string().min(1),
  why: z.string(),
  color: z.enum(COLORS),
  due: dateKeySchema.nullable(),
  createdOn: dateKeySchema,
  measure: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("steps"), steps: z.array(goalStepSchema) }),
    z.object({
      kind: z.literal("count"),
      target: z.number().positive(),
      unit: z.string(),
      /** Where progress comes from: entered by hand, finished books or a habit. */
      source: z.discriminatedUnion("type", [
        z.object({
          type: z.literal("manual"),
          current: z.number().min(0),
          /** How much one tap adds; null = based on the size of the goal. */
          step: z.number().positive().nullable().default(null),
        }),
        z.object({ type: z.literal("books") }),
        z.object({ type: z.literal("habit"), habitId: id }),
      ]),
    }),
  ]),
});
export type Goal = z.infer<typeof goalSchema>;

export const bookSchema = z.object({
  id,
  title: z.string().min(1),
  author: z.string(),
  pages: z.number().int().min(1),
  page: z.number().int().min(0),
  status: z.enum(["unread", "reading", "finished"]),
  color: z.enum(COLORS),
  notes: z.string(),
  finishedOn: dateKeySchema.nullable(),
  addedOn: dateKeySchema,
});
export type Book = z.infer<typeof bookSchema>;

export const noteSchema = z.object({
  id,
  title: z.string(),
  body: z.string(),
  pinned: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Note = z.infer<typeof noteSchema>;

export const SCENES = ["sunrise", "day", "sunset", "night"] as const;
export type Scene = (typeof SCENES)[number];

/** How the scenery and plants are drawn. The first one is the default. */
export const ART_STYLES = ["softLight", "paintedMeadow", "gridCity", "paperValley", "deepReef", "littleCosmos", "lanternAlley", "gionStreet"] as const;
export type ArtStyle = (typeof ART_STYLES)[number];

export const LANGUAGES = ["en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];

export const CALENDAR_VIEWS = ["day", "week", "month"] as const;
export type CalendarView = (typeof CALENDAR_VIEWS)[number];

export const settingsSchema = z.object({
  language: z.enum(LANGUAGES),
  name: z.string(),
  scene: z.enum(["auto", ...SCENES]),
  artStyle: z.enum(ART_STYLES),
  /** Whether the scenery on the home page moves by itself. */
  sceneryMotion: z.boolean(),
  weekStart: z.union([z.literal(0), z.literal(1)]),
  calendarView: z.enum(CALENDAR_VIEWS),
  /** Google calendars to show; null = those visible in Google. */
  googleCalendars: z.array(z.string()).nullable(),
  /** Whether the "Today" panel over the scenery is open; null = wherever it fits. */
  todayOpen: z.boolean().nullable(),
  /** Whether usage statistics are sent; null = not decided (see usage.ts). */
  shareUsage: z.boolean().nullable(),
  onboarded: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  language: "en",
  name: "",
  scene: "auto",
  artStyle: "softLight",
  sceneryMotion: true,
  weekStart: 1,
  calendarView: "month",
  googleCalendars: null,
  todayOpen: null,
  shareUsage: null,
  onboarded: false,
};
