"use client";

import { ExternalLink } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useExternalCalendar } from "@/application/external-calendar";
import { useSettings } from "@/application/planner-provider";
import { useCalendar } from "@/application/use-calendar";
import { useI18n } from "@/application/use-i18n";
import { DayPicker } from "@/components/day-picker";
import { useToast } from "@/components/toaster";
import { Button, ColorPicker, cx, Dialog, Field, newId } from "@/components/ui";
import { DAY_MINUTES } from "@/domain/calendar";
import { fromTimeInput, toTimeInput, weekday } from "@/domain/dates";
import type { CalendarItem, DateKey, Repeat } from "@/domain/entities";
import { sameContent, sameRule, tidy, type CalendarEntry, type Scope } from "@/domain/repeat";
import { GoogleMark } from "./marks";

export const newItem = (patch: Partial<CalendarItem> = {}): CalendarItem => ({
  id: newId(),
  title: "",
  date: null,
  start: null,
  duration: 60,
  color: "river",
  done: false,
  notes: "",
  repeat: null,
  ...patch,
});

const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240, 360, 480];

/** Each menu option and the rule it stands for. */
const RULES = {
  day: { every: "day", interval: 1 },
  week: { every: "week", interval: 1 },
  weeks2: { every: "week", interval: 2 },
  month: { every: "month", interval: 1 },
  year: { every: "year", interval: 1 },
} as const;
type RuleName = keyof typeof RULES;
const RULE_NAMES = Object.keys(RULES) as RuleName[];
const ruleName = (repeat: Repeat | null): RuleName | "none" =>
  RULE_NAMES.find((name) => RULES[name].every === repeat?.every && RULES[name].interval === repeat.interval) ?? "none";

/** Create or edit a task. For a repeating one, the scope is chosen on save or delete. */
export function ItemEditor({
  item,
  isNew,
  today,
  onClose,
}: {
  item: CalendarEntry;
  isNew: boolean;
  today: DateKey;
  onClose: () => void;
}) {
  const calendar = useCalendar();
  const toast = useToast();
  const [settings] = useSettings();
  const [removing, setRemoving] = useState(false);
  const { t, f } = useI18n();
  const durationLabel = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return [h && `${h} ${t.calendar.hour}`, m && `${m} ${t.calendar.minute}`].filter(Boolean).join(" ");
  };
  const [draft, setDraft] = useState(item);
  const set = (patch: Partial<CalendarEntry>) => setDraft((d) => ({ ...d, ...patch }));
  const timed = draft.start !== null;
  const room = DAY_MINUTES - (draft.start ?? 0);
  const durations = [...new Set([...DURATIONS, draft.duration])]
    .filter((d) => d <= room)
    .sort((a, b) => a - b);

  const setDate = (date: DateKey | null) => {
    const { repeat } = draft;
    // "Every Tuesday" becomes "every Thursday" if the date is moved to a Thursday.
    const follows = date && draft.date && repeat?.days.length === 1 && repeat.days[0] === weekday(draft.date);
    set({ date, repeat: follows ? { ...repeat, days: [weekday(date)] } : repeat });
  };
  const setRule = (name: string) => {
    const rule = RULES[name as RuleName];
    if (!rule || !draft.date) return set({ repeat: null });
    set({
      repeat: {
        ...(draft.repeat ?? { until: null, skip: [], done: [] }),
        ...rule,
        days: rule.every === "week" ? (draft.repeat?.days.length ? draft.repeat.days : [weekday(draft.date)]) : [],
      },
    });
  };

  // Marking it done always applies to one day. Changing how it repeats applies to the later ones.
  const changed = !sameContent(draft, item);
  const onlyLater = !sameRule(draft.repeat, item.repeat) || draft.date === null;
  const asks = item.series !== undefined && changed;

  const submit = (scope: Scope) => {
    const title = draft.title.trim();
    if (!title) return;
    const duration = Math.max(15, Math.min(draft.duration, room));
    // In the last 15 minutes of the day, the start is moved earlier so the block fits.
    const start = draft.start === null ? null : Math.min(draft.start, DAY_MINUTES - duration);
    calendar.save({ ...draft, title, duration, start: draft.date ? start : null }, scope);
    onClose();
  };
  const erase = (scope: Scope) => {
    const undo = calendar.remove(item, scope);
    toast(t.calendar.deleted, { label: t.common.undo, run: undo });
    onClose();
  };

  return (
    <Dialog title={isNew ? t.calendar.newTitle : t.calendar.editTitle} onClose={onClose}>
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit(asks && onlyLater ? "later" : "one");
        }}
        className="grid gap-5"
      >
        <Field label={t.common.title}>
          <input className="field" required autoFocus={isNew} maxLength={140} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <Field label={t.calendar.date} hint={draft.date ? undefined : t.calendar.noDate}>
          <div className="flex gap-2">
            <input
              className="field"
              type="date"
              value={draft.date ?? ""}
              onChange={(e) => setDate(e.target.value || null)}
            />
            {draft.date ? (
              <Button onClick={() => setDate(null)}>{t.calendar.clear}</Button>
            ) : (
              <Button onClick={() => setDate(today)}>{t.common.today}</Button>
            )}
          </div>
        </Field>
        {draft.date && (
          <>
            <label className="flex min-h-11 items-center gap-3 font-semibold">
              <input
                type="checkbox"
                className="size-5 accent-(--accent)"
                checked={!timed}
                onChange={(e) => set({ start: e.target.checked ? null : 9 * 60 })}
              />
              {t.calendar.allDay}
            </label>
            {timed && (
              <div className="grid grid-cols-2 gap-3">
                <Field label={t.calendar.starts}>
                  <input
                    className="field"
                    type="time"
                    required
                    value={toTimeInput(draft.start ?? 0)}
                    onChange={(e) => {
                      const start = fromTimeInput(e.target.value);
                      if (start !== null) set({ start });
                    }}
                  />
                </Field>
                <Field label={t.calendar.lasts} hint={t.calendar.until(f.time((draft.start ?? 0) + Math.min(draft.duration, room)))}>
                  <select
                    className="field"
                    value={Math.min(draft.duration, room)}
                    onChange={(e) => set({ duration: Number(e.target.value) })}
                  >
                    {durations.map((d) => (
                      <option key={d} value={d}>
                        {durationLabel(d)}
                      </option>
                    ))}
                    {!durations.includes(Math.min(draft.duration, room)) && (
                      <option value={room}>{durationLabel(room)}</option>
                    )}
                  </select>
                </Field>
              </div>
            )}
            <div className={cx("grid gap-3", draft.repeat && "sm:grid-cols-2")}>
              <Field label={t.calendar.repeat}>
                <select className="field" value={ruleName(draft.repeat)} onChange={(e) => setRule(e.target.value)}>
                  <option value="none">{t.calendar.repeats.none}</option>
                  {RULE_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {t.calendar.repeats[name]}
                    </option>
                  ))}
                </select>
              </Field>
              {draft.repeat && (
                <Field label={t.calendar.repeatUntil}>
                  <input
                    className="field"
                    type="date"
                    min={draft.date}
                    value={draft.repeat.until ?? ""}
                    onChange={(e) => draft.repeat && set({ repeat: { ...draft.repeat, until: e.target.value || null } })}
                  />
                </Field>
              )}
            </div>
            {draft.repeat?.every === "week" && (
              <DayPicker
                label={t.calendar.repeatOn}
                value={draft.repeat.days}
                weekStart={settings.weekStart}
                onChange={(days) => draft.repeat && set({ repeat: { ...draft.repeat, days } })}
              />
            )}
          </>
        )}
        <ColorPicker value={draft.color} onChange={(color) => set({ color })} />
        <Field label={t.common.notes}>
          <textarea className="field min-h-20" rows={2} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input type="checkbox" className="size-5 accent-(--accent)" checked={draft.done} onChange={(e) => set({ done: e.target.checked })} />
          {t.calendar.done}
        </label>
        {draft.date && draft.title.trim() && <GoogleLink draft={{ ...draft, duration: Math.min(draft.duration, room) }} added={!changed} />}
        <div className="sticky bottom-0 -mx-5 -mb-5 border-t border-line bg-surface px-5 py-4 sm:-mx-7 sm:-mb-7 sm:px-7">
        {removing ? (
          <div className="grid gap-2 sm:flex sm:flex-wrap sm:justify-end">
            <Button autoFocus tone="danger" onClick={() => erase("one")}>{t.calendar.removeOne}</Button>
            <Button tone="danger" onClick={() => erase("later")}>{t.calendar.removeLater}</Button>
            <Button onClick={() => setRemoving(false)}>{t.common.cancel}</Button>
          </div>
        ) : asks ? (
          <div className="grid gap-2 sm:flex sm:flex-wrap sm:justify-end">
            {!onlyLater && <Button type="submit" tone="primary">{t.calendar.saveOne}</Button>}
            <Button
              type={onlyLater ? "submit" : "button"}
              tone={onlyLater ? "primary" : "quiet"}
              onClick={onlyLater ? undefined : (e) => e.currentTarget.form?.reportValidity() && submit("later")}
            >
              {t.calendar.saveLater}
            </Button>
            <Button onClick={onClose}>{t.common.cancel}</Button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            {!isNew && (
              <Button tone="danger" data-track="delete_task" className="mr-auto" onClick={() => (item.series ? setRemoving(true) : erase("one"))}>
                {t.common.remove}
              </Button>
            )}
            <Button onClick={onClose}>{t.common.cancel}</Button>
            <Button type="submit" tone="primary">{t.common.save}</Button>
          </div>
        )}
        </div>
      </form>
    </Dialog>
  );
}

/** Takes the task to Google with everything filled in, or to its copy if it was already added. */
function GoogleLink({ draft, added }: { draft: CalendarEntry; added: boolean }) {
  const { t } = useI18n();
  const { newEventUrl, expectChange } = useExternalCalendar();
  const copy = added && draft.copy?.url;
  return (
    <div>
      <a
        href={copy || newEventUrl(tidy({ ...draft, title: draft.title.trim() }))}
        target="_blank"
        rel="noopener noreferrer"
        data-track={copy ? "open_in_google" : "add_to_google"}
        onClick={expectChange}
        className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line px-4 font-semibold hover:bg-sunken"
      >
        <GoogleMark /> {copy ? t.google.open : t.google.add} <ExternalLink size={16} aria-hidden className="text-soft" />
      </a>
      {!copy && <p className="mt-1.5 text-sm text-soft">{t.google.addText}</p>}
    </div>
  );
}
