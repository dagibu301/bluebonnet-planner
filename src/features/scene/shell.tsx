"use client";

import {
  BookOpen,
  Bot,
  CalendarDays,
  Clock,
  Coffee,
  Fish,
  Flower2,
  House,
  Moon,
  MountainSnow,
  NotebookPen,
  Orbit,
  Origami,
  Settings,
  Signpost,
  Store,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, type ReactNode } from "react";
import { APP_NAME, MAKER, SUPPORT_URL } from "@/app-info";
import { useAnalytics } from "@/application/analytics";
import { useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useHabits } from "@/application/use-habits";
import { useNow } from "@/application/use-now";
import { cx } from "@/components/ui";
import { toDateKey } from "@/domain/dates";
import { SCENES, type ArtStyle, type Scene } from "@/domain/entities";
import { legalPath } from "@/features/legal/paths";
import { bloomsFor, todaysGarden } from "./garden";
import { Landscape } from "./landscape";
import { useScene } from "./use-scene";

const LINKS = [
  { href: "/", key: "home", icon: House },
  { href: "/calendar", key: "calendar", icon: CalendarDays },
  { href: "/habits", key: "habits", icon: Flower2 },
  { href: "/goals", key: "goals", icon: Signpost },
  { href: "/books", key: "books", icon: BookOpen },
  { href: "/notes", key: "notes", icon: NotebookPen },
] as const;

const SCENE_ICONS: Record<Scene, typeof Sun> = {
  sunrise: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

/**
 * Hovering paints each icon in its own color. Only the shape that reads as solid is filled, not the rays or the hands:
 * M16 is how the half sun starts in both of its icons.
 */
const SCENE_FILLS: Record<Scene | "auto", string> = {
  auto: "group-hover:[&_circle]:fill-[#8f98a6]/45",
  sunrise: "group-hover:[&_path[d^=M16]]:fill-[#ffb3a0]",
  day: "group-hover:[&_circle]:fill-[#ffd95a]",
  sunset: "group-hover:[&_path[d^=M16]]:fill-[#ff9d5c]",
  night: "group-hover:[&_path]:fill-[#b7bff2]",
};

/** Habits are flowers in the meadows; the other styles have their own icon. */
const HABIT_ICONS: Partial<Record<ArtStyle, typeof Sun>> = { gridCity: Bot, paperValley: Origami, deepReef: Fish, littleCosmos: Orbit, lanternAlley: Store, gionStreet: MountainSnow };
const linkIcon = (link: (typeof LINKS)[number], style: ArtStyle) =>
  (link.key === "habits" && HABIT_ICONS[style]) || link.icon;

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t, language } = useI18n();
  const now = useNow();
  const [settings] = useSettings();
  const scene = useScene();
  const home = pathname === "/";
  const today = toDateKey(now);
  const { active, index } = useHabits();
  const blooms = bloomsFor(todaysGarden(active, today), index, today, settings.weekStart);

  // Set on <html> so the page background and dialogs change too.
  useLayoutEffect(() => {
    document.documentElement.dataset.scene = scene;
  }, [scene]);
  useLayoutEffect(() => {
    document.documentElement.dataset.art = settings.artStyle;
  }, [settings.artStyle]);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div className="frame relative flex min-h-dvh flex-col">
      <a
        href="#content"
        className="absolute top-2 left-2 z-50 -translate-y-20 rounded-xl bg-surface px-4 py-3 font-semibold focus:translate-y-0"
      >
        {t.nav.skip}
      </a>

      {/* The same scenery on every page: when leaving home, the camera rises to the horizon.
          The frame moves up and the scenery is offset down: only transforms are animated, and they stay in step. */}
      <div className="absolute inset-x-0 top-0 h-(--hero) overflow-hidden">
        <div
          className="scenery absolute inset-0 overflow-hidden"
          style={{ transform: home ? "translateY(0)" : "translateY(calc(var(--strip) - var(--hero)))" }}
        >
          {/* Ends a little before the edge does: with fractional display scaling, a hairline of scenery showed below it. */}
          <div className="absolute inset-x-0 top-0 bottom-0.5 overflow-hidden">
            <div
              className="scenery absolute inset-x-0 top-0 bottom-[calc(-2px-var(--drop))]"
              style={{
                transform: home
                  ? "translateY(0)"
                  : "translateY(min(var(--hero) - var(--strip), max(25.2vw, 0.56 * var(--hero)) - var(--rise) - var(--drop)))",
              }}
            >
              <Landscape key={settings.artStyle} style={settings.artStyle} scene={scene} blooms={blooms} moving={home && settings.sceneryMotion} />
            </div>
          </div>
          {home && <div className="sky-veil" />}
          <div className="grass-edge" />
        </div>
      </div>

      <header className="absolute inset-x-0 top-0 z-20 px-4 pt-4 text-(--sky-ink) sm:px-8">
        <div className="mx-auto flex max-w-[1240px] items-center gap-4">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-md font-display text-2xl sky-text">
            {APP_NAME}
          </Link>
          <nav aria-label={t.nav.main} className="mx-auto hidden md:block">
            <ul className="flex rounded-2xl border border-line bg-surface p-1 text-ink">
              {LINKS.map(({ href, key }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    className="flex min-h-10 items-center rounded-xl px-3 text-[15px] font-semibold text-soft hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:text-on-accent lg:px-4"
                  >
                    {t.nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex gap-2 md:ml-0">
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              aria-label={t.nav.support}
              title={t.nav.support}
              data-track="support_header"
              className="group grid size-11 place-items-center rounded-2xl border border-line bg-surface text-ink hover:bg-sunken"
            >
              {/* Plain like its neighbor, so it doesn't compete with the scenery. The one in the footer is always yellow. */}
              <Coffee size={20} className="group-hover:fill-[#ffd95a] group-focus-visible:fill-[#ffd95a]" />
            </a>
            <Link
              href="/settings"
              aria-label={t.nav.settings}
              title={t.nav.settings}
              aria-current={pathname === "/settings" ? "page" : undefined}
              className="group grid size-11 place-items-center rounded-2xl border border-line bg-surface text-ink hover:bg-sunken aria-[current=page]:bg-accent aria-[current=page]:text-on-accent"
            >
              <Settings
                size={20}
                className={cx(pathname !== "/settings" && "group-hover:[&_circle]:fill-surface group-hover:[&_path]:fill-[#8f98a6]/70")}
              />
            </Link>
          </div>
        </div>
      </header>

      <main id="content" className="relative z-10 flex-1 px-4 sm:px-8">
        <div className="mx-auto max-w-[1240px]">{children}</div>
      </main>

      {/* On phones it ends above the fixed navigation. */}
      <footer className="relative z-10 mt-16 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-8 md:pb-6">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 border-t border-line pt-4 text-sm text-soft">
          <p>{t.footer.rights(now.getFullYear(), MAKER)}</p>
          <div className="flex flex-wrap items-center gap-x-6 font-semibold">
            <Link href={legalPath("privacy", settings.language)} className="inline-flex min-h-11 items-center hover:text-ink">
              {t.footer.privacy}
            </Link>
            <Link href={legalPath("terms", settings.language)} className="inline-flex min-h-11 items-center hover:text-ink">
              {t.footer.terms}
            </Link>
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              data-track="support_footer"
              className="inline-flex min-h-11 items-center gap-2 hover:text-ink"
            >
              <Coffee size={18} aria-hidden className="fill-[#ffd95a]" />
              {t.nav.support}
            </a>
          </div>
        </div>
      </footer>

      <nav
        aria-label={t.nav.main}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="flex">
          {LINKS.map((link) => {
            const { href, key } = link;
            const Icon = linkIcon(link, settings.artStyle);
            return (
              <li key={href} className="min-w-0 flex-1">
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="group flex flex-col items-center gap-0.5 pt-2 pb-2 text-xs font-semibold text-soft aria-[current=page]:text-ink"
                >
                  <span className="grid h-7 w-11 place-items-center rounded-full group-aria-[current=page]:bg-accent group-aria-[current=page]:text-on-accent">
                    <Icon size={19} aria-hidden />
                  </span>
                  {t.nav[key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

const switchGroup = "inline-flex rounded-2xl border border-line bg-surface p-1 text-ink";

/** Picks the time of day, or leaves it to the clock. */
export function SceneSwitch({ className }: { className?: string }) {
  const { t } = useI18n();
  const { track } = useAnalytics();
  const [settings, change] = useSettings();
  const option = (value: Scene | "auto", label: string, Icon: typeof Sun) => (
    <button
      key={value}
      type="button"
      aria-pressed={settings.scene === value}
      aria-label={label}
      title={label}
      onClick={() => {
        change({ scene: value });
        track("scene_chosen", { scene: value });
      }}
      className="group grid size-10 place-items-center rounded-xl text-soft hover:text-ink aria-pressed:bg-accent aria-pressed:text-on-accent"
    >
      <Icon size={19} aria-hidden className={cx(settings.scene !== value && SCENE_FILLS[value])} />
    </button>
  );
  return (
    <div role="group" aria-label={t.scenes.label} className={cx("inline-flex gap-2", className)}>
      <div className={switchGroup}>{option("auto", t.scenes.auto, Clock)}</div>
      <div className={switchGroup}>{SCENES.map((scene) => option(scene, t.scenes[scene], SCENE_ICONS[scene]))}</div>
    </div>
  );
}

/** Header of the inner pages, over the strip of scenery. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex h-(--strip) items-end justify-between gap-4 pb-[68px]">
      <h1 className="sky-text font-display text-4xl text-(--sky-ink) sm:text-5xl">{title}</h1>
      {children && <div className="flex gap-2 pb-1">{children}</div>}
    </div>
  );
}
