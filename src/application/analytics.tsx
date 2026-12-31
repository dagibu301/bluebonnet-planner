"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, type ReactNode } from "react";
import type { UsageAnalytics } from "@/domain/analytics";
import { sharesUsage } from "@/domain/usage";
import { useSettings } from "./planner-provider";

const AnalyticsContext = createContext<UsageAnalytics | null>(null);

/** Measures pages and clicks. Screens report the rest with useAnalytics().track. */
export function AnalyticsProvider({ analytics, children }: { analytics: UsageAnalytics; children: ReactNode }) {
  const pathname = usePathname();
  const [{ artStyle, language }] = useSettings();
  const shareUsage = useSharesUsage();

  // In this order: permission, who, where. As layout effects, they run before anything a screen reports on arrival.
  useLayoutEffect(() => analytics.allow(shareUsage), [analytics, shareUsage]);
  useLayoutEffect(
    () => analytics.describe({ art_style: artStyle, app_language: language }),
    [analytics, shareUsage, artStyle, language],
  );
  useLayoutEffect(() => analytics.page(pathname), [analytics, shareUsage, pathname]);

  // One listener for every control with data-track. The visible label is never sent: it can contain what a person
  // wrote, and it changes with the language and the style.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const control = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track]") : null;
      if (control?.dataset.track) analytics.track("button_click", { button: control.dataset.track });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [analytics]);

  return <AnalyticsContext value={analytics}>{children}</AnalyticsContext>;
}

export function useSharesUsage() {
  const [{ shareUsage }] = useSettings();
  return sharesUsage(shareUsage, Intl.DateTimeFormat().resolvedOptions().timeZone);
}

export function useAnalytics() {
  const analytics = useContext(AnalyticsContext);
  if (!analytics) throw new Error("Falta <AnalyticsProvider>.");
  return analytics;
}
