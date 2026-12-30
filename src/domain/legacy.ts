/**
 * Version 1 of the data used Spanish names for some stored values. This is the only file that
 * knows them: it turns anything saved back then, in the browser or in a backup, into version 2.
 */
const VALUES: Record<string, Record<string, Record<string, string>>> = {
  habits: {
    species: {
      lupino: "bluebonnet",
      pincel: "paintbrush",
      girasol: "sunflower",
      equinacea: "coneflower",
      primavera: "primrose",
      nopal: "pricklyPear",
    },
  },
  calendar: { color: { ambar: "amber", malva: "mauve", verde: "green", rio: "river" } },
  books: { status: { pendiente: "unread", leyendo: "reading", terminado: "finished" } },
  settings: {
    scene: { amanecer: "sunrise", dia: "day", atardecer: "sunset", noche: "night" },
    calendarView: { dia: "day", semana: "week", mes: "month" },
  },
};
VALUES.goals = { color: VALUES.calendar.color };
VALUES.books.color = VALUES.calendar.color;

/** Unknown shapes and values pass through untouched; the schemas decide what to do with them. */
export function upgradeFromV1(collection: string, data: unknown): unknown {
  const fields = VALUES[collection];
  if (!fields) return data;
  const upgrade = (record: unknown) => {
    if (typeof record !== "object" || record === null) return record;
    const next: Record<string, unknown> = { ...record };
    for (const [field, names] of Object.entries(fields)) {
      const value = next[field];
      if (typeof value === "string" && Object.hasOwn(names, value)) next[field] = names[value];
    }
    return next;
  };
  return Array.isArray(data) ? data.map(upgrade) : upgrade(data);
}
