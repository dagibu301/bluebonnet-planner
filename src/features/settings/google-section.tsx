"use client";

import { useEffect } from "react";
import { useAnalytics } from "@/application/analytics";
import { useExternalCalendar } from "@/application/external-calendar";
import { useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useToast } from "@/components/toaster";
import { Button } from "@/components/ui";
import { ConnectGoogle, useSyncText } from "@/features/calendar/google-sync";

export function GoogleSection() {
  const { t } = useI18n();
  const toast = useToast();
  const [, change] = useSettings();
  const { track } = useAnalytics();
  const google = useExternalCalendar();
  const syncText = useSyncText();

  // On return from Google, the URL says how it went. Tell the person once, then clean it up.
  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("google");
    if (!result) return;
    window.history.replaceState(null, "", window.location.pathname);
    const { results } = t.google;
    // It comes from the address bar, so only the known ones count.
    const known = Object.hasOwn(results, result) ? (result as keyof typeof results) : "failed";
    toast(results[known]);
    track("google_connect_result", { result: known });
  }, [t, toast, track]);

  if (google.status === "loading" && !google.offline) return null;
  const toggle = (id: string) => {
    const { active } = google;
    change({ googleCalendars: active.includes(id) ? active.filter((a) => a !== id) : [...active, id] });
  };

  return (
    <section id="google">
      <h2 className="font-display text-2xl">{t.google.name}</h2>
      {google.status === "connected" ? (
        <>
          <p className="mt-1 mb-4 text-soft">{t.google.connectedText}</p>
          <fieldset className="mb-4">
            <legend className="mb-1 text-sm font-semibold">{t.google.which}</legend>
            {google.calendars.map((calendar) => (
              <label key={calendar.id} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-(--accent)"
                  checked={google.active.includes(calendar.id)}
                  onChange={() => toggle(calendar.id)}
                />
                <span className="size-3 shrink-0 rounded-[4px]" style={{ background: calendar.color }} />
                <span className="min-w-0 break-words">
                  {calendar.name}
                  {google.failed.includes(calendar.id) && <span className="block text-sm text-soft">{t.google.failedOne}</span>}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled={google.syncing} data-track="sync_google" onClick={() => void google.sync()}>{t.google.syncNow}</Button>
            <Button
              tone="danger"
              data-track="disconnect_google"
              onClick={() => google.disconnect().then(() => toast(t.google.disconnected), () => toast(t.google.offline))}
            >
              {t.google.disconnect}
            </Button>
            <span className="text-sm text-soft" role="status">{syncText}</span>
          </div>
        </>
      ) : google.status === "unavailable" ? (
        <p className="mt-1 text-soft">{t.google.unavailable}</p>
      ) : google.status === "loading" ? (
        <p className="mt-1 text-soft">{t.google.offline}</p>
      ) : (
        <>
          <p className="mt-1 mb-4 text-soft">{google.status === "expired" ? t.google.expired : t.google.text}</p>
          <ConnectGoogle>{google.status === "expired" ? t.google.reconnect : t.google.connect}</ConnectGoogle>
        </>
      )}
    </section>
  );
}
