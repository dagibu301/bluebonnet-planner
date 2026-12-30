"use client";

import { FORMATS, messagesFor } from "@/i18n";
import { useSettings } from "./planner-provider";

export function useI18n() {
  const [{ language, artStyle }] = useSettings();
  return { t: messagesFor(language, artStyle), f: FORMATS[language], language };
}
