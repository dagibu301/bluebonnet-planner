"use client";

import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { APP_NAME } from "@/app-info";
import { parseBackup, type Backup } from "@/application/backup";
import { useBackup, useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useToast } from "@/components/toaster";
import { Button, Dialog, Field, Segmented } from "@/components/ui";
import { toDateKey } from "@/domain/dates";
import { DEFAULT_SETTINGS, LANGUAGES, SCENES, type Scene } from "@/domain/entities";
import { LANGUAGE_NAMES } from "@/i18n";
import { PageHeader } from "@/features/scene/shell";
import { ArtStylePicker } from "./art-style-picker";
import { GoogleSection } from "./google-section";

const EMPTY: Omit<Backup, "exportedAt"> = {
  app: "planner",
  version: 2,
  habits: [],
  habitLogs: [],
  calendar: [],
  goals: [],
  books: [],
  notes: [],
  settings: DEFAULT_SETTINGS,
};

export function SettingsPage() {
  const { t, f } = useI18n();
  const [settings, change] = useSettings();
  const backup = useBackup();
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Backup | null>(null);
  const [erasing, setErasing] = useState(false);

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(backup.create(), null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${APP_NAME.toLowerCase()}-${toDateKey(new Date())}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const restore = async (data: Backup, message: string) => {
    try {
      await backup.restore(data);
      toast(message);
    } catch {
      // The reason was already shown in a toast.
    }
  };

  return (
    <>
      <PageHeader title={t.nav.settings} />
      <div className="grid gap-10">
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="mb-1.5 text-sm font-semibold">{t.settings.language}</p>
            <Segmented
              label={t.settings.language}
              value={settings.language}
              onChange={(language) => change({ language })}
              options={LANGUAGES.map((value) => ({ value, label: LANGUAGE_NAMES[value] }))}
            />
          </div>
          <Field label={t.settings.name}>
            <input className="field" maxLength={40} autoComplete="given-name" value={settings.name} onChange={(e) => change({ name: e.target.value })} />
          </Field>
          <div>
            <p className="mb-1.5 text-sm font-semibold">{t.settings.weekStart}</p>
            <Segmented
              label={t.settings.weekStart}
              value={settings.weekStart}
              onChange={(weekStart) => change({ weekStart })}
              options={[
                { value: 1, label: t.settings.monday },
                { value: 0, label: t.settings.sunday },
              ]}
            />
          </div>
          <Field label={t.settings.scenery}>
            <select className="field" value={settings.scene} onChange={(e) => change({ scene: e.target.value as Scene | "auto" })}>
              <option value="auto">{t.scenes.auto}</option>
              {SCENES.map((scene) => (
                <option key={scene} value={scene}>
                  {t.scenes.always(t.scenes[scene])}
                </option>
              ))}
            </select>
          </Field>
        </section>

        <ArtStylePicker />

        <div className="grid gap-10 lg:grid-cols-2">
          <GoogleSection />

          <section>
            <h2 className="font-display text-2xl">{t.settings.data}</h2>
            <p className="mt-1 mb-4 text-soft">
              {t.settings.dataText}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button tone="primary" onClick={download}>
                <Download size={18} aria-hidden /> {t.settings.download}
              </Button>
              <Button onClick={() => file.current?.click()}>
                <Upload size={18} aria-hidden /> {t.settings.restore}
              </Button>
              <Button tone="danger" onClick={() => setErasing(true)}>
                {t.settings.erase}
              </Button>
            </div>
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
          </section>
        </div>
      </div>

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
                void restore(incoming, t.settings.restored);
                setIncoming(null);
              }}
            >
              {t.settings.restoreAction}
            </Button>
          </div>
        </Dialog>
      )}
      {erasing && (
        <Dialog title={t.settings.eraseTitle} onClose={() => setErasing(false)}>
          <p className="mb-5">
            {t.settings.eraseText}
          </p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setErasing(false)}>{t.common.cancel}</Button>
            <Button
              tone="danger"
              onClick={() => {
                void restore({
                    ...EMPTY,
                    settings: { ...DEFAULT_SETTINGS, language: settings.language },
                    exportedAt: new Date().toISOString() }, t.settings.erased);
                setErasing(false);
              }}
            >
              {t.settings.erase}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
