"use client";

import { useCallback, type ReactNode } from "react";
import { AnalyticsProvider } from "@/application/analytics";
import { ExternalCalendarProvider } from "@/application/external-calendar";
import { PlannerProvider } from "@/application/planner-provider";
import { Toaster, useToast } from "@/components/toaster";
import { Button } from "@/components/ui";
import { Shell } from "@/features/scene/shell";
import { StorageError } from "@/domain/ports";
import { pageMessages } from "@/i18n";
import { analytics } from "@/infrastructure/analytics";
import { externalCalendar } from "@/infrastructure/external-calendar";
import { createRepositories } from "@/infrastructure/repositories";

const explain = (error: Error) => {
  const { errors } = pageMessages();
  return error instanceof StorageError ? errors[error.problem] : errors.unknown;
};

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
  const onError = useCallback((error: Error) => toast(explain(error)), [toast]);
  return (
    <PlannerProvider
      createRepositories={createRepositories}
      onError={onError}
      fallback={<p className="sr-only">Opening your planner…</p>}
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
          <Shell>{children}</Shell>
        </ExternalCalendarProvider>
      </AnalyticsProvider>
    </PlannerProvider>
  );
}
