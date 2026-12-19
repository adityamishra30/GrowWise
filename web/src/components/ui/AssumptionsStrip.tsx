import React from "react";
import { Link } from "react-router-dom";
import { Info } from "lucide-react";

export interface AssumptionsStripProps {
  /** Compact rate summary, e.g. "FD 7.1% (Illustrative)" or "SIP 12.0% gross (Illustrative)" */
  rates: string;
  /** Optional equity expense ratio disclosure */
  expenseRatioPct?: number;
  /** Tax slab percentage (0–30) or "Tax-free (EEE)" */
  taxLabel: string;
  /** Inflation percentage */
  inflationPct: number;
  /** Optional annual step-up percentage */
  stepUpPct?: number;
  /** Config as-of date */
  asOf: string;
}

/**
 * Compact disclosure line placed beneath every calculator and comparator result
 * so users always see the exact assumptions driving the displayed numbers.
 */
export const AssumptionsStrip: React.FC<AssumptionsStripProps> = ({
  rates,
  expenseRatioPct,
  taxLabel,
  inflationPct,
  stepUpPct,
  asOf,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-page px-3.5 py-2.5 text-xs text-muted">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1 font-semibold text-body">
          <Info className="h-3.5 w-3.5 shrink-0 text-primary dark:text-indigo-400" />
          Assumptions used:
        </span>
        <span>{rates}</span>
        {expenseRatioPct !== undefined && (
          <span className="tabular-nums">• Cost: {expenseRatioPct.toFixed(2)}%/yr</span>
        )}
        <span>• Tax: {taxLabel}</span>
        <span className="tabular-nums">• Inflation: {inflationPct.toFixed(1)}%</span>
        {stepUpPct !== undefined && (
          <span className="tabular-nums">• Step-up: {stepUpPct}%/yr</span>
        )}
        <span className="tabular-nums">• As of {asOf}</span>
      </div>
      <Link
        to="/methodology"
        className="shrink-0 font-semibold text-primary hover:underline dark:text-indigo-400"
      >
        How is this calculated?
      </Link>
    </div>
  );
};
