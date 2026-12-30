import type { DateKey, Language } from "@/domain/entities";
import { fromDateKey } from "@/domain/dates";
import { en, type Messages } from "./en";
import { es } from "./es";

export type { Messages };
export const MESSAGES: Record<Language, Messages> = { en, es };
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", es: "Español" };

const cache = new Map<string, Intl.DateTimeFormat>();
function dateFormat(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  let format = cache.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    cache.set(key, format);
  }
  return format;
}

/** Fechas, horas y números escritos como se acostumbra en cada idioma. */
export function createFormat(locale: string) {
  const date = (key: DateKey, options: Intl.DateTimeFormatOptions) =>
    dateFormat(locale, options).format(fromDateKey(key));
  return {
    date,
    longDate: (key: DateKey) => date(key, { weekday: "long", day: "numeric", month: "long" }),
    shortDate: (key: DateKey) => date(key, { day: "numeric", month: "short" }),
    fullDate: (key: DateKey) => date(key, { day: "numeric", month: "long", year: "numeric" }),
    /** Recibe minutos desde medianoche: 570 → "9:30 AM". */
    time: (minutes: number) =>
      dateFormat(locale, {
        hour: "numeric",
        minute: minutes % 60 ? "2-digit" : undefined,
        hour12: true,
      }).format(new Date(2026, 0, 1, Math.floor(minutes / 60) % 24, minutes % 60)),
    number: (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 }),
  };
}
export type Format = ReturnType<typeof createFormat>;
export const FORMATS: Record<Language, Format> = {
  en: createFormat(en.locale),
  es: createFormat(es.locale),
};

/** Para avisos y errores que viven fuera de los datos: usa el idioma que tiene la página. */
export const pageMessages = (): Messages =>
  MESSAGES[document.documentElement.lang as Language] ?? en;
