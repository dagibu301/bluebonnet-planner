"use client";

import { useRef, useState, type ComponentType } from "react";
import { parseBackup, type Backup } from "@/application/backup";
import { useBackup, useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useToast } from "@/components/toaster";
import { Button, Dialog } from "@/components/ui";
import { toDateKey } from "@/domain/dates";

/** Replaces everything with a copy, once the person confirms. Whoever restores one already knows the app. */
export function RestoreCopy({ button: Trigger }: { button: ComponentType<{ onClick: () => void }> }) {
  const { t, f } = useI18n();
  const [settings] = useSettings();
  const backup = useBackup();
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Backup | null>(null);

  const restore = async (data: Backup) => {
    try {
      // Sharing statistics is decided here, not in the copy: restoring an old one must not turn it back on.
      await backup.restore({ ...data, settings: { ...data.settings, onboarded: true, shareUsage: settings.shareUsage } });
      toast(t.settings.restored);
    } catch {
      // The reason was already shown in a toast.
    }
  };

  return (
    <>
      <Trigger onClick={() => file.current?.click()} />
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={async (event) => {
          const chosen = event.target.files?.[0];
          event.target.value = "";
          if (!chosen) return;
          const data = parseBackup(await chosen.text());
          if (data) setIncoming(data);
          else toast(t.settings.badFile);
        }}
      />
      {incoming && (
        <Dialog title={t.settings.restoreTitle} onClose={() => setIncoming(null)}>
          <p className="mb-5">
            {t.settings.restoreText(
              f.fullDate(toDateKey(new Date(incoming.exportedAt))),
              incoming.habits.length,
              incoming.calendar.length,
              incoming.goals.length,
              incoming.books.length,
              incoming.notes.length,
            )}
          </p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setIncoming(null)}>{t.common.cancel}</Button>
            <Button
              tone="primary"
              onClick={() => {
                void restore(incoming);
                setIncoming(null);
              }}
            >
              {t.settings.restoreAction}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
