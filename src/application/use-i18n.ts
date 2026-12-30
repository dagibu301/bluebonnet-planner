"use client";

import { FORMATS, MESSAGES } from "@/i18n";
import { useSettings } from "./planner-provider";

export function useI18n() {
  const [{ language }] = useSettings();
  return { t: MESSAGES[language], f: FORMATS[language], language };
}
