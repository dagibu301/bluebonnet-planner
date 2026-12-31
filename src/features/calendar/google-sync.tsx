"use client";

import { RefreshCw } from "lucide-react";
import { useExternalCalendar } from "@/application/external-calendar";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { cx, IconButton } from "@/components/ui";
import { GoogleMark } from "./marks";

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
