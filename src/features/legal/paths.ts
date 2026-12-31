import type { Language } from "@/domain/entities";

export type LegalDocument = "privacy" | "terms";

/** Each language has its own address, so it can be read and shared without opening the planner. */
export const legalPath = (document: LegalDocument, language: Language) =>
  language === "en" ? (`/${document}` as const) : (`/es/${document}` as const);
