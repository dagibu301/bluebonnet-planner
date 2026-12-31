"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnalyticsProvider } from "@/application/analytics";
import { ExternalCalendarProvider } from "@/application/external-calendar";
import { PlannerProvider, useSettings } from "@/application/planner-provider";
import { Toaster, useToast } from "@/components/toaster";
import { Button } from "@/components/ui";
import { Welcome, WelcomeLoading } from "@/features/home/welcome";
import { EMPTY_DRAFT, type Draft } from "@/features/landing/start-form";
import { Shell } from "@/features/scene/shell";
import type { Language } from "@/domain/entities";
import { StorageError } from "@/domain/ports";
import { pageMessages } from "@/i18n";
import { analytics } from "@/infrastructure/analytics";
import { externalCalendar } from "@/infrastructure/external-calendar";
import { createRepositories } from "@/infrastructure/repositories";

const explain = (error: Error) => {
  const { errors } = pageMessages();
  return error instanceof StorageError ? errors[error.problem] : errors.unknown;
};

/** Addresses that welcome newcomers, and their language. */
const LANDINGS: Record<string, Language | undefined> = { "/": "en", "/es": "es" };

/** Connects the app to the place where the data is stored. */
export function PlannerRoot({ children }: { children: ReactNode }) {
  return (
    <Toaster>
      <Connected>{children}</Connected>
    </Toaster>
  );
}

function Connected({ children }: { children: ReactNode }) {
  const toast = useToast();
  const landing = LANDINGS[usePathname()];
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const onError = useCallback((error: Error) => toast(explain(error)), [toast]);
  return (
    <PlannerProvider
      createRepositories={createRepositories}
      onError={onError}
      fallback={
        landing ? (
          <WelcomeLoading path={landing} draft={draft} onDraft={setDraft} />
        ) : (
          <p className="sr-only">Opening your planner…</p>
        )
      }
      renderError={(error, retry) => (
        <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 p-6">
          <h1 className="font-display text-3xl">{pageMessages().errors.title}</h1>
          <p>{explain(error)}</p>
          <p className="text-soft">{pageMessages().errors.safe}</p>
          <Button tone="primary" className="justify-self-start" onClick={retry}>
            {pageMessages().errors.retry}
          </Button>
        </main>
      )}
    >
      <AnalyticsProvider analytics={analytics}>
        <ExternalCalendarProvider source={externalCalendar}>
          <Door landing={landing} draft={draft} onDraft={setDraft}>
            {children}
          </Door>
        </ExternalCalendarProvider>
      </AnalyticsProvider>
    </PlannerProvider>
  );
}

/** Newcomers get the landing page; everyone else, their planner. */
function Door({ landing, draft, onDraft, children }: { landing?: Language; draft: Draft; onDraft: (draft: Draft) => void; children: ReactNode }) {
  const [{ onboarded }] = useSettings();
  const router = useRouter();
  const moved = onboarded && landing === "es";
  useEffect(() => {
    if (moved) router.replace("/");
  }, [moved, router]);
  if (landing && !onboarded) return <Welcome path={landing} draft={draft} onDraft={onDraft} />;
  if (moved) return null;
  return <Shell>{children}</Shell>;
}
