import { Coffee } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME, MAKER, SITE_NAME, SITE_URL, SUPPORT_URL } from "@/app-info";
import { ART_STYLES, LANGUAGES, type Language } from "@/domain/entities";
import { legalPath } from "@/features/legal/paths";
import { previewImage } from "@/features/scene/art";
import { MESSAGES } from "@/i18n";
import { LANDING, landingPath } from "@/i18n/landing";

/** The year the app came out: the server draws this page once, so it can't ask for today's. */
const YEAR = 2026;

/** Describes the app to search engines, in the format they share. */
const appData = (language: Language) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    alternateName: APP_NAME,
    url: SITE_URL + landingPath(language),
    description: LANDING[language].metaDescription,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: LANGUAGES,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    image: `${SITE_URL}/landing/day.webp`,
    publisher: { "@type": "Organization", name: MAKER },
  }).replaceAll("<", "\\u003c");

/**
 * The first thing newcomers see at "/": what the app is, with the way in at the top. The server draws it whole, which
 * is what search engines read. Whoever already has a planner never sees it (see `.landing` in globals.css).
 */
export function Landing({ language, form, onLanguage }: { language: Language; form: ReactNode; onLanguage?: (language: Language) => void }) {
  const t = LANDING[language];
  const app = MESSAGES[language];
  const other = language === "en" ? "es" : "en";
  const screens = [
    { name: "calendar", ...t.inside.calendar },
    { name: "habits", ...t.inside.habits },
  ];
  return (
    <div lang={language} className="landing overflow-x-clip">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: appData(language) }} />
      <div className="landing-hero relative flex flex-col px-4 text-(--sky-ink) sm:px-8">
        <header className="mx-auto flex w-full max-w-[1240px] items-center gap-x-6 pt-4 font-semibold">
          <Link href={landingPath(language)} className="sky-text mr-auto inline-flex min-h-11 items-center font-display text-2xl font-normal">
            {APP_NAME}
          </Link>
          <a href="#styles" className="sky-text inline-flex min-h-11 items-center max-sm:hidden">{t.nav.styles}</a>
          <a href="#questions" className="sky-text inline-flex min-h-11 items-center max-sm:hidden">{t.nav.questions}</a>
          <Link href={landingPath(other)} lang={other} data-track="landing_language" onClick={() => onLanguage?.(other)} className="sky-text inline-flex min-h-11 items-center">
            {t.nav.otherLanguage}
          </Link>
        </header>
        <main className="mx-auto w-full max-w-[1240px] pt-5 sm:pt-7">
          <h1 className="sky-text max-w-[15em] font-display text-[clamp(2.1rem,4vw,3.3rem)] leading-[1.08] text-balance">{t.title}</h1>
          <p className="sky-text mt-3 max-w-[30em] text-lg font-semibold text-balance">{t.subtitle}</p>
          <section
            id="start"
            aria-label={t.start}
            className="mt-6 w-full max-w-[430px] scroll-mt-4 rounded-3xl border border-line bg-surface p-5 text-ink shadow-[0_18px_50px_rgb(10_30_40/0.22)]"
          >
            {form}
          </section>
        </main>
        <div className="grass-edge" />
      </div>

      <div className="mx-auto grid max-w-[1304px] gap-20 px-4 pt-14 pb-10 sm:px-8 sm:pt-20 [&>section]:scroll-mt-8">
        <section>
          <h2 className="font-display text-3xl sm:text-4xl">{t.inside.title}</h2>
          <p className="mt-3 max-w-[60ch] text-lg text-soft">{t.inside.text}</p>
          <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
            {screens.map(({ name, title, text, alt }) => (
              <div key={name}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and in WebP */}
                <img
                  src={`/landing/${name}-${language}.webp`}
                  alt={alt}
                  width={1280}
                  height={764}
                  loading="lazy"
                  className="h-auto w-full rounded-2xl border border-line"
                />
                <h3 className="mt-4 font-display text-2xl">{title}</h3>
                <p className="mt-1.5 max-w-[52ch] text-soft">{text}</p>
              </div>
            ))}
          </div>
          <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.inside.more.map(({ title, text }) => (
              <div key={title}>
                <dt className="font-display text-xl">{title}</dt>
                <dd className="mt-1 text-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="styles">
          <h2 className="font-display text-3xl sm:text-4xl">{t.styles.title}</h2>
          <p className="mt-3 max-w-[60ch] text-lg text-soft">{t.styles.text}</p>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 lg:grid-cols-4">
            {ART_STYLES.map((style) => (
              <li key={style}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and in WebP */}
                <img
                  {...previewImage(style, "day")}
                  sizes="(min-width: 64rem) 290px, 50vw"
                  alt=""
                  width={640}
                  height={360}
                  loading="lazy"
                  className="h-auto w-full rounded-xl"
                />
                <h3 className="mt-2.5 font-semibold">{app.art[style].name}</h3>
                <p className="text-[15px] leading-snug text-soft max-sm:hidden">{app.art[style].text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="questions">
          <h2 className="font-display text-3xl sm:text-4xl">{t.questions.title}</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {t.questions.items.map(({ question, answer }) => (
              <div key={question} className="grid gap-x-10 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
                <h3 className="text-lg font-semibold">{question}</h3>
                <p className="max-w-[65ch] text-soft">{answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-5">
          <h2 className="font-display text-3xl">{t.ready.title}</h2>
          <a
            href="#start"
            data-track="landing_start_again"
            className="inline-flex min-h-12 items-center rounded-xl bg-accent px-5 font-semibold text-on-accent hover:brightness-110"
          >
            {t.ready.action}
          </a>
        </section>
      </div>

      <footer className="mx-auto max-w-[1304px] px-4 pb-6 text-sm text-soft sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-4">
          <p>{app.footer.rights(YEAR, MAKER)}</p>
          <div className="flex flex-wrap items-center gap-x-6 font-semibold">
            <Link href={legalPath("privacy", language)} className="inline-flex min-h-11 items-center hover:text-ink">{app.footer.privacy}</Link>
            <Link href={legalPath("terms", language)} className="inline-flex min-h-11 items-center hover:text-ink">{app.footer.terms}</Link>
            <a href={SUPPORT_URL} target="_blank" rel="noreferrer" data-track="support_landing" className="inline-flex min-h-11 items-center gap-2 hover:text-ink">
              <Coffee size={18} aria-hidden className="fill-[#ffd95a]" />
              {app.nav.support}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
