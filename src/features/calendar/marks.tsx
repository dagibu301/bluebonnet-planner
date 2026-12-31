import { useExternalCalendar } from "@/application/external-calendar";
import { useI18n } from "@/application/use-i18n";
import { APP_NAME } from "@/app-info";
import { cx } from "@/components/ui";
import type { CalendarEntry } from "@/domain/repeat";

export function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.7 7.2l7.7 6C44.4 38 47 32 47 24.6z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

/** Tells your tasks from Google's events. With Google not connected everything is yours, so it isn't shown. */
export function SourceMarks({ item, className }: { item: CalendarEntry; className?: string }) {
  const { t } = useI18n();
  const { status } = useExternalCalendar();
  if (status !== "connected" || item.external) return null;
  return (
    <span className={cx("flex shrink-0 gap-0.5", className)}>
      {item.copy && (
        <span title={t.google.both} className="grid size-4 place-items-center rounded-[5px] bg-white">
          <GoogleMark size={10} />
        </span>
      )}
      <span
        title={t.google.mine(APP_NAME)}
        aria-hidden
        className="grid size-4 place-items-center rounded-[5px] bg-white font-sans text-[11px] leading-none font-extrabold text-[#3247a6] no-underline"
      >
        {APP_NAME[0]}
      </span>
    </span>
  );
}
