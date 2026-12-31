"use client";

import { useLayoutEffect, useRef } from "react";
import { Button, cx, Field } from "@/components/ui";
import type { Language, Species } from "@/domain/entities";
import { plantImage } from "@/features/scene/art";
import { MESSAGES } from "@/i18n";
import { FORM_ID, takeEarlyDraft } from "./early-draft";

const SEED_NAMES = ["water", "move", "read", "sleep", "meditate", "noSpend"] as const;
export type SeedName = (typeof SEED_NAMES)[number];
export const SEEDS: Record<SeedName, { species: Species; target: number }> = {
  water: { species: "bluebonnet", target: 8 },
  move: { species: "paintbrush", target: 1 },
  read: { species: "sunflower", target: 1 },
  sleep: { species: "coneflower", target: 1 },
  meditate: { species: "primrose", target: 1 },
  noSpend: { species: "pricklyPear", target: 1 },
};

/** What the person has filled in so far. */
export interface Draft {
  name: string;
  picked: SeedName[];
}
export const EMPTY_DRAFT: Draft = { name: "", picked: [] };

const read = (form: HTMLFormElement): Draft => {
  const data = new FormData(form);
  return { name: String(data.get("name") ?? ""), picked: SEED_NAMES.filter((seed) => data.getAll("seed").includes(seed)) };
};

/** Field that had the focus when the loading form gave way to the working one. */
let focused: string | null = null;

/**
 * Name and first habits. The server draws it, and a second one takes its place when the app is ready: `draft` carries
 * over what was filled in, and the focus moves along so a phone's keyboard doesn't close.
 */
export function StartForm({
  language,
  draft,
  onDraft,
  onStart,
}: {
  language: Language;
  draft: Draft;
  onDraft: (draft: Draft) => void;
  /** Missing while the app loads. */
  onStart?: (draft: Draft) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const t = MESSAGES[language].welcome;
  useLayoutEffect(() => {
    const element = form.current;
    const early = takeEarlyDraft();
    if (early) onDraft(early);
    const field = focused && element?.elements.namedItem(focused);
    if (field instanceof HTMLInputElement) {
      field.focus({ preventScroll: true });
      field.setSelectionRange(field.value.length, field.value.length);
    }
    focused = null;
    return () => {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement && active.type === "text" && element?.contains(active)) focused = active.name;
    };
  }, [onDraft]);

  return (
    <form
      ref={form}
      id={FORM_ID}
      autoComplete="off"
      onChange={(event) => onDraft(read(event.currentTarget))}
      onSubmit={(event) => {
        event.preventDefault();
        onStart?.(read(event.currentTarget));
      }}
      className="grid gap-5"
    >
      <Field label={t.name}>
        <input name="name" className="field" autoComplete="given-name" maxLength={40} defaultValue={draft.name} />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t.seeds}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SEED_NAMES.map((seed) => {
            const { species } = SEEDS[seed];
            const picked = draft.picked.includes(seed);
            return (
              <label
                key={seed}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-line bg-sunken px-2 pt-2 pb-2.5 text-center text-sm leading-tight font-semibold has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
              >
                <input type="checkbox" name="seed" value={seed} defaultChecked={picked} className="sr-only" />
                {/* eslint-disable-next-line @next/next/no-img-element -- small drawing, already WebP */}
                <img
                  key={String(picked)}
                  src={plantImage("softLight", species, picked ? 3 : 1)}
                  alt=""
                  width={400}
                  height={700}
                  className={cx("h-14 w-auto origin-bottom object-contain object-bottom", picked && "animate-bloom")}
                />
                {t[seed]}
              </label>
            );
          })}
        </div>
      </fieldset>
      {/* Without this, sending the form early would reload the page with the name in the address. */}
      <Button type="submit" tone="primary" disabled={!onStart} className="disabled:cursor-pointer! disabled:opacity-100!">
        {t.start(draft.picked.length)}
      </Button>
    </form>
  );
}
