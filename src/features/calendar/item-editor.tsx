"use client";

import { useState, type FormEvent } from "react";
import { useI18n } from "@/application/use-i18n";
import { Button, ColorPicker, Dialog, Field, newId } from "@/components/ui";
import { DAY_MINUTES } from "@/domain/calendar";
import { fromTimeInput, toTimeInput } from "@/domain/dates";
import type { CalendarItem, DateKey } from "@/domain/entities";

export const newItem = (patch: Partial<CalendarItem> = {}): CalendarItem => ({
  id: newId(),
  title: "",
  date: null,
  start: null,
  duration: 60,
  color: "rio",
  done: false,
  notes: "",
  ...patch,
});

const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240, 360, 480];

export function ItemEditor({
  item,
  isNew,
  today,
  onSave,
  onDelete,
  onClose,
}: {
  item: CalendarItem;
  isNew: boolean;
  today: DateKey;
  onSave: (item: CalendarItem) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const { t, f } = useI18n();
  const durationLabel = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return [h && `${h} ${t.calendar.hour}`, m && `${m} ${t.calendar.minute}`].filter(Boolean).join(" ");
  };
  const [draft, setDraft] = useState(item);
  const set = (patch: Partial<CalendarItem>) => setDraft((d) => ({ ...d, ...patch }));
  const timed = draft.start !== null;
  const room = DAY_MINUTES - (draft.start ?? 0);
  const durations = [...new Set([...DURATIONS, draft.duration])]
    .filter((d) => d <= room)
    .sort((a, b) => a - b);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) return;
    const duration = Math.max(15, Math.min(draft.duration, room));
    // En los últimos 15 minutos del día se adelanta el inicio para que el bloque quepa.
    const start = draft.start === null ? null : Math.min(draft.start, DAY_MINUTES - duration);
    onSave({ ...draft, title, duration, start: draft.date ? start : null });
    onClose();
  };

  return (
    <Dialog title={isNew ? t.calendar.newTitle : t.calendar.editTitle} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <Field label={t.common.title}>
          <input className="field" required autoFocus={isNew} maxLength={140} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <Field label={t.calendar.date} hint={draft.date ? undefined : t.calendar.noDate}>
          <div className="flex gap-2">
            <input
              className="field"
              type="date"
              value={draft.date ?? ""}
              onChange={(e) => set({ date: e.target.value || null })}
            />
            {draft.date ? (
              <Button onClick={() => set({ date: null })}>{t.calendar.clear}</Button>
            ) : (
              <Button onClick={() => set({ date: today })}>{t.common.today}</Button>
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
        <div className="flex flex-wrap justify-end gap-2">
          {onDelete && (
            <Button tone="danger" className="mr-auto" onClick={() => { onDelete(); onClose(); }}>
              {t.common.remove}
            </Button>
          )}
          <Button onClick={onClose}>{t.common.cancel}</Button>
          <Button type="submit" tone="primary">{t.common.save}</Button>
        </div>
      </form>
    </Dialog>
  );
}
