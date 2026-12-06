"use client";

import { useId, type ReactNode } from "react";
import { Rich } from "@/components/Tex";

export function Card({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`border-border bg-card rounded-xl border p-4 sm:p-5 ${className}`}
    >
      {title && <h2 className="mb-3 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

/**
 * Uncontrolled number field: keeps whatever is being typed and only notifies
 * the parent when the input holds a valid number. To reset it (e.g. when a
 * preset changes) remount it through `key`.
 * `label` may contain inline math between `$...$`.
 */
export function NumField({
  label,
  unit,
  value,
  onChange,
  step = "any",
}: {
  label: string;
  unit?: string;
  value: number;
  onChange: (v: number) => void;
  step?: string;
}) {
  const id = useId();
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-muted">
        <Rich text={label} />
      </span>
      <span className="flex items-center gap-2">
        <input
          id={id}
          name={id}
          type="number"
          inputMode="decimal"
          step={step}
          defaultValue={value}
          onChange={(e) => {
            const v = e.target.valueAsNumber;
            if (Number.isFinite(v)) onChange(v);
          }}
          className="border-border bg-background focus:border-accent w-full min-w-0 rounded-md border px-2 py-1.5 font-mono tabular-nums outline-none"
        />
        {unit && <span className="text-muted w-8 shrink-0">{unit}</span>}
      </span>
    </label>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  const id = useId();
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="flex justify-between">
        <span className="text-muted">
          <Rich text={label} />
        </span>
        <span className="font-mono tabular-nums">{display}</span>
      </span>
      <input
        id={id}
        name={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
        className="accent-accent"
      />
    </label>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="border-border rounded-lg border px-3 py-2">
      <div className="text-muted text-xs">
        <Rich text={label} />
      </div>
      <div className="font-mono text-lg tabular-nums">{value}</div>
      {hint && (
        <div className="text-muted text-xs">
          <Rich text={hint} />
        </div>
      )}
    </div>
  );
}

/** Pill-style toggle button used for presets and option groups. */
export function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-sm ${
        active
          ? "border-accent bg-accent/10 text-accent"
          : "border-border text-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
