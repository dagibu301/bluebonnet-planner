import type { ArtStyle, DateKey, Language } from "@/domain/entities";
import { fromDateKey } from "@/domain/dates";
import { en, type Messages } from "./en";
import { es } from "./es";
import { STYLE_WORDS, type StyleWords } from "./style-words";

export type { Messages };
export const MESSAGES: Record<Language, Messages> = { en, es };

const withWords = (base: Messages, words: StyleWords): Messages => ({
  ...base,
  ...words,
  home: { ...base.home, ...words.home },
  welcome: { ...base.welcome, ...words.welcome },
  habits: { ...base.habits, ...words.habits },
});

// Built once per style and language, so the texts keep the same identity between renders.
const styled = new Map<string, Messages>();
export function messagesFor(language: Language, style: ArtStyle): Messages {
  const words = STYLE_WORDS[language][style];
  if (!words) return MESSAGES[language];
  const key = `${language}:${style}`;
  const ready = styled.get(key) ?? withWords(MESSAGES[language], words);
  styled.set(key, ready);
  return ready;
}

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

/** Dates, times and numbers written the way each language does. */
export function createFormat(locale: string) {
  const date = (key: DateKey, options: Intl.DateTimeFormatOptions) =>
    dateFormat(locale, options).format(fromDateKey(key));
  return {
    date,
    longDate: (key: DateKey) => date(key, { weekday: "long", day: "numeric", month: "long" }),
    shortDate: (key: DateKey) => date(key, { day: "numeric", month: "short" }),
    fullDate: (key: DateKey) => date(key, { day: "numeric", month: "long", year: "numeric" }),
    /** Takes minutes since midnight: 570 → "9:30 AM". */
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

/** For notices and errors that live outside the data: uses the page's current language. */
export const pageMessages = (): Messages =>
  MESSAGES[document.documentElement.lang as Language] ?? en;
