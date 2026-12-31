import type { Metadata } from "next";
import { SITE_NAME } from "@/app-info";
import type { Language } from "@/domain/entities";
import { en } from "./en";
import { es } from "./es";
import type { LandingTexts } from "./types";

export const LANDING: Record<Language, LandingTexts> = { en, es };
export const landingPath = (language: Language) => (language === "en" ? "/" : "/es") as "/" | "/es";

export function landingMetadata(language: Language): Metadata {
  const { metaTitle, metaDescription } = LANDING[language];
  return {
    title: { absolute: metaTitle },
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: { canonical: landingPath(language), languages: { en: "/", es: "/es", "x-default": "/" } },
    openGraph: { type: "website", siteName: SITE_NAME, title: metaTitle, description: metaDescription, url: landingPath(language), locale: language },
    twitter: { card: "summary_large_image", title: metaTitle, description: metaDescription },
  };
}
