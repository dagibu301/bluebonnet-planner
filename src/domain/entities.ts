import { z } from "zod";

/** Fecha local "AAAA-MM-DD". Nunca se guarda en UTC: un hábito pertenece a tu día. */
export const dateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export type DateKey = z.infer<typeof dateKeySchema>;

const id = z.string().min(1);

export const SPECIES = [
  "lupino",
  "pincel",
  "girasol",
  "equinacea",
  "primavera",
  "nopal",
] as const;
export type Species = (typeof SPECIES)[number];

export const habitSchema = z.object({
  id,
  name: z.string().min(1),
  species: z.enum(SPECIES),
  /** Cuántas veces al día. 1 = hecho o no hecho. */
  target: z.number().int().min(1),
  unit: z.string(),
  /** Días en que toca: 0 = domingo … 6 = sábado. */
  days: z.array(z.number().int().min(0).max(6)).min(1),
  /** Meta semanal ("3 veces por semana", el día que sea). Con esto, `days` no cuenta. */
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

export const COLORS = ["indigo", "coral", "ambar", "malva", "verde", "rio"] as const;
export type Color = (typeof COLORS)[number];

export const REPEATS = ["day", "week", "month", "year"] as const;
/** Regla de una tarea que se repite. Se guarda una sola tarea; las repeticiones se calculan. */
export const repeatSchema = z.object({
  every: z.enum(REPEATS),
  interval: z.number().int().min(1),
  /** Solo si es por semana: 0 = domingo … 6 = sábado. */
  days: z.array(z.number().int().min(0).max(6)),
  /** Último día posible, incluido. */
  until: dateKeySchema.nullable(),
  /** Días quitados o movidos por separado. */
  skip: z.array(dateKeySchema),
  /** Días ya hechos. */
  done: z.array(dateKeySchema),
});
export type Repeat = z.infer<typeof repeatSchema>;

/**
 * Todo lo que puede ir en el calendario.
 * - Sin fecha: está "por agendar".
 * - Con fecha y sin hora: todo el día.
 */
export const calendarItemSchema = z.object({
  id,
  title: z.string().min(1),
  date: dateKeySchema.nullable(),
  /** Minutos desde medianoche. */
  start: z.number().int().min(0).max(1439).nullable(),
  duration: z.number().int().min(15).max(1440),
  color: z.enum(COLORS),
  done: z.boolean(),
  notes: z.string(),
  /** Si se repite, `date` es el primer día y lo hecho se anota en la regla. */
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
      /** De dónde sale el avance: a mano, de los libros terminados o de un hábito. */
      source: z.discriminatedUnion("type", [
        z.object({ type: z.literal("manual"), current: z.number().min(0) }),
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
  status: z.enum(["pendiente", "leyendo", "terminado"]),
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

export const SCENES = ["amanecer", "dia", "atardecer", "noche"] as const;
export type Scene = (typeof SCENES)[number];

export const LANGUAGES = ["en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];

export const CALENDAR_VIEWS = ["dia", "semana", "mes"] as const;
export type CalendarView = (typeof CALENDAR_VIEWS)[number];

export const settingsSchema = z.object({
  language: z.enum(LANGUAGES),
  name: z.string(),
  scene: z.enum(["auto", ...SCENES]),
  weekStart: z.union([z.literal(0), z.literal(1)]),
  calendarView: z.enum(CALENDAR_VIEWS),
  /** Calendarios de Google que se muestran; null = los que están visibles en Google. */
  googleCalendars: z.array(z.string()).nullable(),
  onboarded: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  language: "en",
  name: "",
  scene: "auto",
  weekStart: 1,
  calendarView: "mes",
  googleCalendars: null,
  onboarded: false,
};
