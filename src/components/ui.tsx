"use client";

import { Check, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { useI18n } from "@/application/use-i18n";
import { COLORS, type Color } from "@/domain/entities";
import { COLOR_VALUES } from "./colors";

export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ");

export const newId = () => crypto.randomUUID();

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "quiet" | "danger";
};
export function Button({ tone = "quiet", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 font-semibold whitespace-nowrap",
        tone === "primary" && "bg-accent text-on-accent hover:brightness-110",
        tone === "quiet" && "border border-line bg-surface text-ink hover:bg-sunken",
        tone === "danger" &&
          "border border-line bg-surface text-[#b3261e] hover:bg-sunken in-data-[scene=sunset]:text-[#ffb4a9] in-data-[scene=night]:text-[#ffb4a9]",
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({
  label,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        "grid size-11 shrink-0 place-items-center rounded-xl text-soft hover:bg-sunken hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-soft">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={cx("flex rounded-xl border border-line bg-sunken p-1", className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-lg px-3.5 text-center text-sm font-semibold text-soft has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export function ColorPicker({ value, onChange }: { value: Color; onChange: (color: Color) => void }) {
  const name = useId();
  const { t } = useI18n();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{t.common.color}</legend>
      <div className="flex flex-wrap gap-2">
        {COLORS.map((color) => (
          <label
            key={color}
            title={t.colors[color]}
            className="grid size-10 cursor-pointer place-items-center rounded-full text-white outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-accent"
            style={{ background: COLOR_VALUES[color] }}
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              aria-label={t.colors[color]}
              checked={color === value}
              onChange={() => onChange(color)}
            />
            {color === value && <Check size={18} strokeWidth={3} aria-hidden />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Mounts already open: the caller decides when it exists. */
export function Dialog({
  title,
  onClose,
  children,
  dismissible = true,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  dismissible?: boolean;
  /** For pictures: uses most of the screen. */
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { t } = useI18n();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  const pressedOutside = useRef(false);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === ref.current;
      }}
      onClick={(event) => {
        if (dismissible && pressedOutside.current && event.target === ref.current) onClose();
      }}
      className={cx(
        "scroll-thin m-auto max-h-[90dvh] overflow-y-auto rounded-3xl border border-line bg-surface p-0 text-ink backdrop:bg-black/45",
        wide ? "w-[min(960px,calc(100vw-24px),150dvh-210px)]" : "w-[min(520px,calc(100vw-24px))]",
      )}
    >
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3">
          <h2 id={titleId} className="font-display text-2xl leading-tight">
            {title}
          </h2>
          {dismissible && (
            <IconButton label={t.common.close} onClick={onClose} className="-mt-1.5 -mr-2">
              <X size={20} />
            </IconButton>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line px-5 py-8 text-center">
      <p className="font-display text-xl">{title}</p>
      {children && <p className="mx-auto mt-1.5 max-w-md text-soft">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Meter({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className="h-2.5 overflow-hidden rounded-full border border-line bg-sunken"
    >
      <div
        className="h-full rounded-full bg-accent transition-transform duration-500 ease-(--ease-out)"
        style={{
          transform: `translateX(${(value - 1) * 100}%)`,
          background: color && `color-mix(in oklab, white var(--lift, 0%), ${color})`,
        }}
      />
    </div>
  );
}
