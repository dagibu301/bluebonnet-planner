"use client";

import { Download, Upload } from "lucide-react";
import { useState } from "react";
import { APP_NAME } from "@/app-info";
import { useAnalytics, useSharesUsage } from "@/application/analytics";
import type { Backup } from "@/application/backup";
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
import { RestoreCopy } from "./restore-copy";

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
  const { t } = useI18n();
  const [settings, change] = useSettings();
  const { available, track } = useAnalytics();
  const backup = useBackup();
  const toast = useToast();
  const shareUsage = useSharesUsage();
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

  const erase = async () => {
    try {
      const { language, shareUsage } = settings;
      await backup.restore({
        ...EMPTY,
        settings: { ...DEFAULT_SETTINGS, language, shareUsage },
        exportedAt: new Date().toISOString(),
      });
      toast(t.settings.erased);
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
              onChange={(language) => {
                change({ language });
                track("language_chosen", { language });
              }}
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
            <select className="field" value={settings.scene} onChange={(e) => {
              const scene = e.target.value as Scene | "auto";
              change({ scene });
              track("scene_chosen", { scene });
            }}>
              <option value="auto">{t.scenes.auto}</option>
              {SCENES.map((scene) => (
                <option key={scene} value={scene}>
                  {t.scenes.always(t.scenes[scene])}
                </option>
              ))}
            </select>
          </Field>
        </section>

        <div className="grid gap-5">
          <ArtStylePicker />
          <Checkbox
            label={t.settings.motion}
            text={t.settings.motionText}
            checked={settings.sceneryMotion}
            onChange={(sceneryMotion) => change({ sceneryMotion })}
          />
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          <GoogleSection />

          <section>
            <h2 className="font-display text-2xl">{t.settings.data}</h2>
            <p className="mt-1 mb-4 text-soft">
              {t.settings.dataText}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button tone="primary" data-track="download_copy" onClick={download}>
                <Download size={18} aria-hidden /> {t.settings.download}
              </Button>
              <RestoreCopy button={RestoreButton} />
              <Button tone="danger" data-track="erase_everything" onClick={() => setErasing(true)}>
                {t.settings.erase}
              </Button>
            </div>
            {available && (
              <div className="mt-6">
                <Checkbox
                  label={t.settings.usage}
                  text={t.settings.usageText}
                  checked={shareUsage}
                  onChange={(shareUsage) => change({ shareUsage })}
                />
              </div>
            )}
          </section>
        </div>
      </div>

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
                void erase();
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

function Checkbox({ label, text, checked, onChange }: {
  label: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex w-fit cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-(--accent)"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-soft">{text}</span>
      </span>
    </label>
  );
}

function RestoreButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <Button data-track="restore_copy" onClick={onClick}>
      <Upload size={18} aria-hidden /> {t.settings.restore}
    </Button>
  );
}
