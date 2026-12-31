"use client";

import { RefreshCw } from "lucide-react";
import { useExternalCalendar } from "@/application/external-calendar";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { cx, IconButton } from "@/components/ui";

/** Plain link, not <Link>: Next must not prefetch the consent page. */
export function ConnectGoogle({ children, className }: { children: React.ReactNode; className?: string }) {
  const { connectUrl } = useExternalCalendar();
  return (
    <a
      href={connectUrl}
      data-track="connect_google"
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 text-center font-semibold hover:bg-sunken",
        className,
      )}
    >
      <GoogleMark /> {children}
    </a>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.7 7.2l7.7 6C44.4 38 47 32 47 24.6z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export function useSyncText() {
  const { t } = useI18n();
  const { syncing, syncedAt, offline } = useExternalCalendar();
  const now = useNow();
  if (syncing) return t.google.syncing;
  if (offline) return t.google.offline;
  if (syncedAt === null) return "";
  return t.google.synced(Math.max(0, Math.floor((now.getTime() - syncedAt) / 60_000)));
}

/** Google status next to the calendar: connect, sync or reconnect. */
export function GoogleSync() {
  const { t } = useI18n();
  const { status, syncing, sync } = useExternalCalendar();
  const text = useSyncText();
  if (status === "disconnected") return <ConnectGoogle className="w-full">{t.google.connect}</ConnectGoogle>;
  if (status === "expired") {
    return (
      <div className="grid gap-2">
        <p className="text-sm text-soft">{t.google.expired}</p>
        <ConnectGoogle className="w-full">{t.google.reconnect}</ConnectGoogle>
      </div>
    );
  }
  if (status !== "connected") return null;
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-line py-1 pr-1 pl-4">
      <p className="min-w-0 text-sm" role="status">
        <span className="block font-semibold">{t.google.name}</span>
        <span className="text-soft">{text}</span>
      </p>
      <IconButton label={t.google.syncNow} disabled={syncing} data-track="sync_google" onClick={() => void sync()}>
        <RefreshCw size={18} className={cx(syncing && "animate-spin")} />
      </IconButton>
    </div>
  );
}
