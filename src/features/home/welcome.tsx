"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { useAnalytics } from "@/application/analytics";
import { useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useHabits } from "@/application/use-habits";
import { newId } from "@/components/ui";
import { toDateKey } from "@/domain/dates";
import type { Language } from "@/domain/entities";
import { RestoreCopy } from "@/features/settings/restore-copy";
import { MESSAGES } from "@/i18n";
import { LANDING } from "@/i18n/landing";
import { Landing } from "@/features/landing/landing";
import { SEEDS, StartForm, type Draft } from "@/features/landing/start-form";

/** The landing page once the app is ready: from here it can plant the first habits. */
export function Welcome({ path, draft, onDraft }: { path: Language; draft: Draft; onDraft: (draft: Draft) => void }) {
  const [settings, change] = useSettings();
  const habits = useHabits();
  const { track } = useAnalytics();
  const router = useRouter();
  // "/es" is always in Spanish. "/" is in English unless the person had already chosen.
  const language = path === "es" ? "es" : settings.language;

  // Only on arrival: the link to the English page also changes it, on the way out.
  useEffect(() => {
    if (path === "es") change({ language: "es" });
  }, [path, change]);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    // Everything may have just been deleted: this page is no longer hidden.
    delete document.documentElement.dataset.planner;
  }, [language]);

  const start = ({ name, picked }: Draft) => {
    const t = MESSAGES[language].welcome;
    picked.forEach((seed, i) =>
      habits.save({
        id: newId(),
        name: t[seed],
        ...SEEDS[seed],
        unit: seed === "water" ? t.glasses : "",
        days: [0, 1, 2, 3, 4, 5, 6],
        perWeek: null,
        archived: false,
        order: habits.active.length + i,
        createdOn: toDateKey(new Date()),
      }),
    );
    change({ name: name.trim(), language, onboarded: true });
    track("onboarding_finished", {});
    window.scrollTo(0, 0);
    if (path === "es") router.replace("/");
  };

  return (
    <Landing
      language={language}
      onLanguage={(next) => change({ language: next })}
      form={
        <>
          <StartForm key={language} language={language} draft={draft} onDraft={onDraft} onStart={start} />
          <RestoreCopy button={HaveCopy} />
        </>
      }
    />
  );
}

const haveCopy = "mt-2 -mb-2 grid min-h-11 w-full place-items-center rounded-lg text-sm font-semibold text-soft underline decoration-line decoration-2 underline-offset-4";

function HaveCopy({ onClick }: { onClick: () => void }) {
  const { language } = useI18n();
  return (
    <button type="button" onClick={onClick} data-track="landing_restore" className={`${haveCopy} hover:text-ink`}>
      {LANDING[language].haveCopy}
    </button>
  );
}

/** What the server draws, and what is seen until the app is ready. Same look, so nothing moves when it is. */
export function WelcomeLoading({ path, draft, onDraft }: { path: Language; draft: Draft; onDraft: (draft: Draft) => void }) {
  return (
    <Landing
      language={path}
      form={
        <>
          <StartForm language={path} draft={draft} onDraft={onDraft} />
          <p className={haveCopy}>{LANDING[path].haveCopy}</p>
        </>
      }
    />
  );
}
