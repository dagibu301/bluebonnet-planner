"use client";

import {
  BookOpen,
  CalendarDays,
  Flower2,
  House,
  Moon,
  NotebookPen,
  Settings,
  Sun,
  Sunrise,
  Sunset,
  Signpost,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, type ReactNode } from "react";
import { APP_NAME } from "@/app-info";
import { useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useHabits } from "@/application/use-habits";
import { useNow } from "@/application/use-now";
import { cx } from "@/components/ui";
import { sceneForHour, toDateKey } from "@/domain/dates";
import { SCENES, type Scene } from "@/domain/entities";
import { bloomsFor, todaysGarden } from "./garden";
import { Landscape } from "./landscape";

const LINKS = [
  { href: "/", key: "home", icon: House },
  { href: "/calendar", key: "calendar", icon: CalendarDays },
  { href: "/habits", key: "habits", icon: Flower2 },
  { href: "/goals", key: "goals", icon: Signpost },
  { href: "/books", key: "books", icon: BookOpen },
  { href: "/notes", key: "notes", icon: NotebookPen },
] as const;

const SCENE_ICONS: Record<Scene, typeof Sun> = {
  amanecer: Sunrise,
  dia: Sun,
  atardecer: Sunset,
  noche: Moon,
};

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t, language } = useI18n();
  const now = useNow();
  const [settings] = useSettings();
  const scene = settings.scene === "auto" ? sceneForHour(now.getHours()) : settings.scene;
  const home = pathname === "/";
  const today = toDateKey(now);
  const { active, index } = useHabits();
  const blooms = bloomsFor(todaysGarden(active, today), index, today, settings.weekStart);

  // Va en <html> para que también cambien el fondo de la página y los diálogos.
  useLayoutEffect(() => {
    document.documentElement.dataset.scene = scene;
  }, [scene]);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div className="frame relative">
      <a
        href="#content"
        className="absolute top-2 left-2 z-50 -translate-y-20 rounded-xl bg-surface px-4 py-3 font-semibold focus:translate-y-0"
      >
        {t.nav.skip}
      </a>

      {/* El mismo paisaje en todas las páginas: al salir del inicio, la cámara sube al horizonte.
          El marco sube y el paisaje se compensa hacia abajo: así solo se animan transforms y van a la par. */}
      <div className="absolute inset-x-0 top-0 h-(--hero) overflow-hidden">
        <div
          className="scenery absolute inset-0 overflow-hidden"
          style={{ transform: home ? "translateY(0)" : "translateY(calc(var(--strip) - var(--hero)))" }}
        >
          <div
            className="scenery absolute inset-x-0 top-0 -bottom-(--drop)"
            style={{
              transform: home
                ? "translateY(0)"
                : "translateY(min(var(--hero) - var(--strip), max(25.2vw, 0.56 * var(--hero)) - 44px - var(--drop)))",
            }}
          >
            <Landscape scene={scene} blooms={blooms} />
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
          <Link
            href="/settings"
            aria-label={t.nav.settings}
            title={t.nav.settings}
            aria-current={pathname === "/settings" ? "page" : undefined}
            className="ml-auto grid size-11 place-items-center rounded-2xl border border-line bg-surface text-ink hover:bg-sunken aria-[current=page]:bg-accent aria-[current=page]:text-on-accent md:ml-0"
          >
            <Settings size={20} />
          </Link>
        </div>
      </header>

      <main id="content" className="relative z-10 px-4 pb-32 sm:px-8 md:pb-16">
        <div className="mx-auto max-w-[1240px]">{children}</div>
      </main>

      <nav
        aria-label={t.nav.main}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="flex">
          {LINKS.map(({ href, key, icon: Icon }) => (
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
          ))}
        </ul>
      </nav>
    </div>
  );
}

/** Cambia el momento del día. Tocar el que ya está elegido vuelve a seguir el reloj. */
export function SceneSwitch({ className }: { className?: string }) {
  const { t } = useI18n();
  const [settings, change] = useSettings();
  return (
    <div
      role="group"
      aria-label={t.scenes.label}
      className={cx("inline-flex rounded-2xl border border-line bg-surface p-1 text-ink", className)}
    >
      {SCENES.map((scene) => {
        const Icon = SCENE_ICONS[scene];
        const label = t.scenes[scene];
        const active = settings.scene === scene;
        return (
          <button
            key={scene}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={active ? t.scenes.follow(label) : label}
            onClick={() => change({ scene: active ? "auto" : scene })}
            className="grid size-10 place-items-center rounded-xl text-soft hover:text-ink aria-pressed:bg-accent aria-pressed:text-on-accent"
          >
            <Icon size={19} />
          </button>
        );
      })}
    </div>
  );
}

/** Encabezado de las páginas interiores, sobre la franja de paisaje. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex h-(--strip) items-end justify-between gap-4 pb-[68px]">
      <h1 className="sky-text font-display text-4xl text-(--sky-ink) sm:text-5xl">{title}</h1>
      {children && <div className="flex gap-2 pb-1">{children}</div>}
    </div>
  );
}
