import React, { useEffect, useId, useState } from "react";
import { formatCompactINR, formatIndianGrouping, formatINR, parseINR } from "@growwise/engine";

/* ------------------------------------------------------------------ */
/* Amount field                                                        */
/* ------------------------------------------------------------------ */

export interface AmountFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  /** Quick-pick values shown as pills below the slider */
  presets?: number[];
  hint?: string;
}

/**
 * Rupee amount input with a slider and quick-pick presets.
 *
 * The raw text is held locally while typing and only clamped on blur. The
 * previous inline version re-applied the minimum on every keystroke, so
 * selecting all and typing "5" in a field with a 1,000 floor snapped to
 * "1,000" and the next digit appended to that, giving "10,005".
 */
export const AmountField: React.FC<AmountFieldProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1000,
  presets,
  hint,
}) => {
  const id = useId();
  const errorId = `${id}-error`;
  const [draft, setDraft] = useState<string | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  // Reset the draft when the value changes from outside this field.
  useEffect(() => {
    setDraft(null);
  }, [value]);

  const handleDraftChange = (raw: string) => {
    setDraft(raw);
    const trimmed = raw.replace(/[₹,\s]/g, "");
    if (trimmed === "") {
      setValidationMsg(`Enter an amount between ${formatINR(min)} and ${formatINR(max)}.`);
      return;
    }
    const parsed = parseINR(raw);
    if (!Number.isFinite(parsed) || raw.trim().startsWith("-")) {
      setValidationMsg(`Enter a valid amount between ${formatINR(min)} and ${formatINR(max)}.`);
    } else if (parsed < min) {
      setValidationMsg(`Minimum amount is ${formatINR(min)}. Value will be adjusted.`);
    } else if (parsed > max) {
      setValidationMsg(`Maximum amount is ${formatINR(max)}. Value will be adjusted.`);
    } else {
      setValidationMsg(null);
    }
  };

  const commit = () => {
    if (draft === null) return;
    const rawTrimmed = draft.trim();
    const parsed = rawTrimmed.startsWith("-") ? min - 1 : parseINR(draft);
    if (!Number.isFinite(parsed) || parsed < min) {
      setValidationMsg(`Adjusted to minimum allowed value (${formatINR(min)}).`);
      setDraft(null);
      onChange(min);
      return;
    }
    if (parsed > max) {
      setValidationMsg(`Adjusted to maximum allowed value (${formatINR(max)}).`);
      setDraft(null);
      onChange(max);
      return;
    }
    setValidationMsg(null);
    setDraft(null);
    onChange(parsed);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-body">
          {label}
        </label>

        <div className="relative">
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
            ₹
          </span>
          <input
            id={id}
            type="text"
            inputMode="numeric"
            aria-invalid={validationMsg !== null}
            aria-describedby={validationMsg ? errorId : undefined}
            value={draft ?? formatIndianGrouping(value)}
            onChange={(e) => handleDraftChange(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            className="w-36 rounded-control border border-border bg-page py-1.5 pl-6 pr-2.5 text-right text-sm font-bold tabular-nums text-body focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {validationMsg && (
        <p id={errorId} role="alert" className="text-xs font-medium text-amber-700 dark:text-amber-400">
          {validationMsg}
        </p>
      )}

      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer rounded-pill bg-page accent-primary"
      />

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={`shrink-0 rounded-pill px-2.5 py-1 text-xs font-medium transition-colors ${
                value === preset
                  ? "bg-primary font-semibold text-white"
                  : "border border-border bg-page text-muted hover:text-body"
              }`}
            >
              {formatCompactINR(preset)}
            </button>
          ))}
        </div>
      )}

      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Slider field                                                        */
/* ------------------------------------------------------------------ */

export interface SliderFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  /** Formatted value shown beside the label, e.g. "7.1% p.a." */
  display: string;
  /** Tailwind text colour class for the displayed value */
  displayClassName?: string;
  /** Tailwind accent colour class for the slider thumb */
  accentClassName?: string;
}

/** Labelled range slider with a live value readout. */
export const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  display,
  displayClassName = "text-primary dark:text-indigo-400",
  accentClassName = "accent-primary",
}) => {
  const id = useId();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-body">
          {label}
        </label>
        <span className={`text-sm font-bold tabular-nums ${displayClassName}`}>{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`h-1.5 w-full cursor-pointer rounded-pill bg-page ${accentClassName}`}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Rate field                                                          */
/* ------------------------------------------------------------------ */

export interface RateFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
}

/**
 * Percentage input paired with a slider.
 *
 * Like AmountField, the text is held as a draft so that clearing the box or
 * typing "7." does not momentarily set the rate to 0%.
 */
export const RateField: React.FC<RateFieldProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.1,
}) => {
  const id = useId();
  const errorId = `${id}-error`;
  const [draft, setDraft] = useState<string | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(null);
  }, [value]);

  const handleDraftChange = (raw: string) => {
    setDraft(raw);
    const trimmed = raw.trim();
    if (trimmed === "") {
      setValidationMsg(`Enter a rate between ${min}% and ${max}%.`);
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setValidationMsg(`Enter a valid rate between ${min}% and ${max}%.`);
    } else if (parsed < min) {
      setValidationMsg(`Minimum rate is ${min}%. Value will be adjusted.`);
    } else if (parsed > max) {
      setValidationMsg(`Maximum rate is ${max}%. Value will be adjusted.`);
    } else {
      setValidationMsg(null);
    }
  };

  const commit = () => {
    if (draft === null) return;
    const parsed = Number(draft.trim());
    if (!Number.isFinite(parsed) || parsed < min) {
      setValidationMsg(`Adjusted to minimum allowed rate (${min}%).`);
      setDraft(null);
      onChange(min);
      return;
    }
    if (parsed > max) {
      setValidationMsg(`Adjusted to maximum allowed rate (${max}%).`);
      setDraft(null);
      onChange(max);
      return;
    }
    setValidationMsg(null);
    setDraft(null);
    onChange(parsed);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-body">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <input
            id={id}
            type="text"
            inputMode="decimal"
            aria-invalid={validationMsg !== null}
            aria-describedby={validationMsg ? errorId : undefined}
            value={draft ?? String(value)}
            onChange={(e) => handleDraftChange(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            className="w-20 rounded-control border border-border bg-page px-2.5 py-1.5 text-right text-sm font-bold tabular-nums text-body focus:border-primary focus:outline-none"
          />
          <span className="text-sm font-medium text-muted">%</span>
        </div>
      </div>
      {validationMsg && (
        <p id={errorId} role="alert" className="text-xs font-medium text-amber-700 dark:text-amber-400">
          {validationMsg}
        </p>
      )}
      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer rounded-pill bg-page accent-primary"
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Toggle                                                              */
/* ------------------------------------------------------------------ */

export interface ToggleFieldProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Tailwind background class applied when checked */
  activeClassName?: string;
}

/** Switch control in a bordered row. */
export const ToggleField: React.FC<ToggleFieldProps> = ({
  label,
  description,
  checked,
  onChange,
  activeClassName = "peer-checked:bg-primary",
}) => {
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-4 rounded-control border border-border bg-page p-3.5">
      <div className="space-y-0.5">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold text-body">
          {label}
        </label>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </div>

      <label className="relative inline-flex shrink-0 cursor-pointer items-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <div
          className={`h-5 w-9 rounded-pill bg-border after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 ${activeClassName}`}
        />
      </label>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Tax slab select                                                     */
/* ------------------------------------------------------------------ */

/** Marginal slab options, with the 4% health and education cess noted. */
export const TAX_SLAB_OPTIONS = [
  { value: 0, label: "0% Slab (below threshold)" },
  { value: 0.05, label: "5% Slab (5.2% with cess)" },
  { value: 0.1, label: "10% Slab (10.4% with cess)" },
  { value: 0.15, label: "15% Slab (15.6% with cess)" },
  { value: 0.2, label: "20% Slab (20.8% with cess)" },
  { value: 0.3, label: "30% Slab (31.2% with cess)" },
] as const;

export interface TaxSlabFieldProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

/** Income tax slab selector, repeated across every calculator. */
export const TaxSlabField: React.FC<TaxSlabFieldProps> = ({
  value,
  onChange,
  label = "Your Income Tax Slab",
}) => {
  const id = useId();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-body">
          {label}
        </label>
        <span className="text-sm font-bold tabular-nums text-primary dark:text-indigo-400">
          {(value * 100).toFixed(0)}% Slab
        </span>
      </div>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-control border border-border bg-page px-3 py-2.5 text-sm font-medium text-body focus:border-primary focus:outline-none"
      >
        {TAX_SLAB_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Segmented control                                                   */
/* ------------------------------------------------------------------ */

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedFieldProps<T extends string> {
  label?: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
}

/** Inline choice control used for payout mode and chart view toggles. */
export function SegmentedField<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedFieldProps<T>) {
  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-semibold text-body">{label}</span>}
      <div
        role="group"
        aria-label={label}
        className="grid gap-1 rounded-control border border-border bg-page p-1 text-center"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded px-2 py-1.5 text-xs font-semibold transition-colors ${
              value === opt.value ? "bg-card text-body shadow-xs" : "text-muted hover:text-body"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
