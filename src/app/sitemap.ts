import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app-info";
import { LANGUAGES, type Language } from "@/domain/entities";
import { legalPath } from "@/features/legal/paths";
import { landingPath } from "@/i18n/landing";

/** The public pages, each in both languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: ((language: Language) => string)[] = [landingPath, (l) => legalPath("privacy", l), (l) => legalPath("terms", l)];
  return pages.flatMap((path) => {
    const languages = Object.fromEntries(LANGUAGES.map((l) => [l, SITE_URL + path(l)]));
    return LANGUAGES.map((l) => ({ url: SITE_URL + path(l), alternates: { languages } }));
  });
}
