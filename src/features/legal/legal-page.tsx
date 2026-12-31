import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { APP_NAME } from "@/app-info";
import type { Language } from "@/domain/entities";
import { en } from "@/i18n/legal/en";
import { es } from "@/i18n/legal/es";
import { legalPath, type LegalDocument } from "./paths";

const TEXTS = { en, es };
const DOCUMENTS: LegalDocument[] = ["privacy", "terms"];

export const legalMetadata = (document: LegalDocument, language: Language) => ({
  title: TEXTS[language][document].title,
  alternates: { languages: { en: legalPath(document, "en"), es: legalPath(document, "es") } },
});

const link = "font-semibold text-accent underline underline-offset-2 hover:brightness-110";

/** Turns the web and email addresses in a text into links. */
function Linked({ text }: { text: string }) {
  return text.split(/(https:\/\/\S+|\S+@\S+\.\w+)/).map((part, i) =>
    i % 2 === 0 ? (
      <Fragment key={i}>{part}</Fragment>
    ) : (
      <a key={i} href={part.includes("@") ? `mailto:${part}` : part} className={`${link} break-words`}>
        {part.replace("https://", "")}
      </a>
    ),
  );
}

export function LegalPage({ document, language }: { document: LegalDocument; language: Language }) {
  const texts = TEXTS[language];
  const { title, updated, intro, sections } = texts[document];
  return (
    <div lang={language} className="mx-auto max-w-[68ch] px-4 py-6 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-display text-2xl" aria-label={texts.back}>
          <ArrowLeft size={20} aria-hidden /> {APP_NAME}
        </Link>
        <Link
          href={legalPath(document, language === "en" ? "es" : "en")}
          lang={language === "en" ? "es" : "en"}
          className={`${link} inline-flex min-h-11 items-center`}
        >
          {texts.otherLanguage}
        </Link>
      </header>
      <main className="mt-8 text-[1.0625rem] leading-relaxed">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 text-soft">{updated}</p>
        <p className="mt-6">{intro}</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="font-display text-2xl">{section.title}</h2>
            {section.body.map((block, i) =>
              typeof block === "string" ? (
                <p key={i} className="mt-3">
                  <Linked text={block} />
                </p>
              ) : (
                <ul key={i} className="mt-3 grid list-disc gap-1.5 pl-5 marker:text-soft">
                  {block.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ),
            )}
          </section>
        ))}
      </main>
      <footer className="mt-14 flex gap-6 border-t border-line pt-4">
        {DOCUMENTS.map((other) => (
          <Link
            key={other}
            href={legalPath(other, language)}
            aria-current={other === document ? "page" : undefined}
            className="inline-flex min-h-11 items-center font-semibold text-soft hover:text-ink aria-[current=page]:text-ink"
          >
            {texts[other].title}
          </Link>
        ))}
      </footer>
    </div>
  );
}
