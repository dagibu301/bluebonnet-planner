"use client";

import { ExternalLink } from "lucide-react";
import { useExternalCalendar } from "@/application/external-calendar";
import { useI18n } from "@/application/use-i18n";
import { Dialog } from "@/components/ui";
import type { CalendarEntry } from "@/domain/repeat";

/** Details of a Google event. View only; to change it, open it in Google. */
export function ExternalEventDialog({ entry, onClose }: { entry: CalendarEntry; onClose: () => void }) {
  const { t, f } = useI18n();
  const { expectChange } = useExternalCalendar();
  if (!entry.external || !entry.date) return null;
  const { event, calendar } = entry.external;
  return (
    <Dialog title={entry.title || t.google.busy} onClose={onClose}>
      <dl className="grid gap-4">
        <div>
          <dt className="text-sm text-soft">{t.google.when}</dt>
          <dd className="font-semibold first-letter:uppercase">
            {f.longDate(entry.date)}
            <span className="block font-normal">
              {entry.start === null ? t.calendar.allDay : t.calendar.range(f.time(entry.start), f.time(entry.start + entry.duration))}
            </span>
          </dd>
        </div>
        {event.location && (
          <div>
            <dt className="text-sm text-soft">{t.google.where}</dt>
            <dd className="break-words">{event.location}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm text-soft">{t.google.calendar}</dt>
          <dd className="flex items-center gap-2 break-all">
            <span className="size-3 shrink-0 rounded-[4px]" style={{ background: calendar.color }} /> {calendar.name}
          </dd>
        </div>
      </dl>
      {event.url && (
        <a
          href={event.url}
          data-track="open_in_google"
          onClick={expectChange}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-on-accent hover:brightness-110"
        >
          <ExternalLink size={18} aria-hidden /> {t.google.open}
        </a>
      )}
    </Dialog>
  );
}
