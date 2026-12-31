"use client";

import { Check, Maximize2 } from "lucide-react";
import { useId, useState } from "react";
import { useAnalytics } from "@/application/analytics";
import { useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { Button, Dialog, Segmented } from "@/components/ui";
import { ART_STYLES, SCENES, type ArtStyle, type Scene } from "@/domain/entities";
import { previewImage } from "@/features/scene/art";
import { useScene } from "@/features/scene/use-scene";

/** Chooses how the scenery and plants are drawn. The thumbnail opens a larger preview. */
export function ArtStylePicker() {
  const { t } = useI18n();
  const name = useId();
  const scene = useScene();
  const [settings, change] = useSettings();
  const [open, setOpen] = useState<ArtStyle | null>(null);
  const { track } = useAnalytics();
  const choose = (artStyle: ArtStyle) => {
    change({ artStyle });
    track("style_chosen", { style: artStyle });
  };

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{t.settings.artStyle}</legend>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4">
        {ART_STYLES.map((style) => (
          <div
            key={style}
            className="overflow-hidden rounded-2xl border border-line bg-surface has-checked:border-accent has-checked:ring-1 has-checked:ring-accent"
          >
            <button
              type="button"
              aria-label={t.art.expand(t.art[style].name)}
              title={t.art.expand(t.art[style].name)}
              onClick={() => {
                setOpen(style);
                track("style_previewed", { style });
              }}
              className="group relative block aspect-video w-full cursor-zoom-in overflow-hidden"
            >
              <Preview style={style} scene={scene} sizes="(min-width: 36rem) 400px, 100vw" />
              <span className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-xl bg-surface/90 text-ink group-hover:bg-surface">
                <Maximize2 size={17} aria-hidden />
              </span>
            </button>
            <label className="flex cursor-pointer items-start gap-3 p-3.5 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent">
              <input
                type="radio"
                name={name}
                className="mt-1 size-4 shrink-0 accent-accent outline-none"
                checked={settings.artStyle === style}
                onChange={() => choose(style)}
              />
              <span>
                <span className="block font-semibold">{t.art[style].name}</span>
                <span className="block text-sm text-soft">{t.art[style].text}</span>
              </span>
            </label>
          </div>
        ))}
      </div>
      {open && (
        <PreviewDialog
          style={open}
          initialScene={scene}
          inUse={settings.artStyle === open}
          onUse={() => {
            choose(open);
            setOpen(null);
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </fieldset>
  );
}

function PreviewDialog({ style, initialScene, inUse, onUse, onClose }: {
  style: ArtStyle;
  initialScene: Scene;
  inUse: boolean;
  onUse: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [scene, setScene] = useState(initialScene);
  return (
    <Dialog title={t.art[style].name} onClose={onClose} wide>
      <div className="aspect-video overflow-hidden rounded-2xl bg-sunken">
        <Preview style={style} scene={scene} sizes="min(904px, 100vw)" />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t.scenes.label}
          value={scene}
          onChange={setScene}
          options={SCENES.map((value) => ({ value, label: t.scenes[value] }))}
          className="max-sm:w-full max-sm:[&_label]:px-1.5"
        />
        {inUse ? (
          <p className="flex min-h-11 items-center gap-2 font-semibold max-sm:mx-auto">
            <Check size={18} strokeWidth={3} aria-hidden /> {t.art.inUse}
          </p>
        ) : (
          <Button tone="primary" onClick={onUse} className="max-sm:w-full">
            {t.art.use}
          </Button>
        )}
      </div>
    </Dialog>
  );
}

function Preview({ style, scene, sizes }: { style: ArtStyle; scene: Scene; sizes: string }) {
  const { t } = useI18n();
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already in two sizes and WebP
    <img
      {...previewImage(style, scene)}
      sizes={sizes}
      alt={t.art.alt(t.art[style].name, t.scenes[scene])}
      width={1680}
      height={945}
      draggable={false}
      className="size-full object-cover select-none"
    />
  );
}
