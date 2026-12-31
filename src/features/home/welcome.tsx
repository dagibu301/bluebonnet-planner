"use client";

import { useState, type FormEvent } from "react";
import { APP_NAME } from "@/app-info";
import { useAnalytics } from "@/application/analytics";
import { useSettings } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useHabits } from "@/application/use-habits";
import { Button, Dialog, Field, newId } from "@/components/ui";
import type { DateKey, Species } from "@/domain/entities";
import { Plant } from "@/features/scene/plant";

type SeedName = "water" | "move" | "read" | "sleep" | "meditate" | "noSpend";
const SEEDS: { key: SeedName; species: Species; target: number }[] = [
  { key: "water", species: "bluebonnet", target: 8 },
  { key: "move", species: "paintbrush", target: 1 },
  { key: "read", species: "sunflower", target: 1 },
  { key: "sleep", species: "coneflower", target: 1 },
  { key: "meditate", species: "primrose", target: 1 },
  { key: "noSpend", species: "pricklyPear", target: 1 },
];

/** First time only: name and first seeds. */
export function Welcome({ today }: { today: DateKey }) {
  const { t } = useI18n();
  const [, change] = useSettings();
  const habits = useHabits();
  const { track } = useAnalytics();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<SeedName[]>([]);

  const finish = (event?: FormEvent) => {
    event?.preventDefault();
    SEEDS.filter((s) => picked.includes(s.key)).forEach(({ key, species, target }, order) =>
      habits.save({
        id: newId(),
        name: t.welcome[key],
        species,
        target,
        unit: key === "water" ? t.welcome.glasses : "",
        days: [0, 1, 2, 3, 4, 5, 6],
        perWeek: null,
        archived: false,
        order,
        createdOn: today,
      }),
    );
    change({ name: name.trim(), onboarded: true });
    track("onboarding_finished", {});
  };

  return (
    <Dialog title={t.welcome.title(APP_NAME)} onClose={() => finish()} dismissible={false}>
      <form onSubmit={finish} className="grid gap-6">
        <Field label={t.welcome.name}>
          <input className="field" autoFocus autoComplete="given-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <fieldset>
          <legend className="font-semibold">{t.welcome.seeds}</legend>
          <p className="mb-3 text-soft">{t.welcome.seedsText}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SEEDS.map((seed) => (
              <label
                key={seed.key}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-line bg-sunken p-3 text-center leading-tight font-semibold has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={picked.includes(seed.key)}
                  onChange={(e) =>
                    setPicked(e.target.checked ? [...picked, seed.key] : picked.filter((p) => p !== seed.key))
                  }
                />
                <Plant species={seed.species} progress={picked.includes(seed.key) ? 1 : 0.4} className="h-20" />
                {t.welcome[seed.key]}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" tone="primary">
          {t.welcome.start(picked.length)}
        </Button>
      </form>
    </Dialog>
  );
}
