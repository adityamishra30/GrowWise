import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { getInstrumentRule } from "@growwise/engine";
import type { CalculationResult } from "@growwise/engine";

export interface BeatsInflationStripProps {
  selectedInstruments: string[];
  results: Record<string, CalculationResult>;
}

/**
 * Displays one accessible chip per selected instrument showing whether its
 * post-tax annualised return beats inflation. Uses icon + explicit text
 * ("Beats inflation" / "Loses purchasing power") so colour is never the only signal.
 */
export const BeatsInflationStrip: React.FC<BeatsInflationStripProps> = ({
  selectedInstruments,
  results,
}) => {
  return (
    <div
      className="flex flex-wrap items-center gap-2.5"
      role="region"
      aria-label="Beats inflation summary"
    >
      <span className="text-xs font-bold uppercase tracking-wider text-muted mr-1">
        Beats inflation?
      </span>
      {selectedInstruments.map((id) => {
        const res = results[id];
        if (!res) return null;
        const rule = getInstrumentRule(id);
        const realReturn = res.summary.realReturn;
        const beats = realReturn >= 0;
        const realPct = `${realReturn >= 0 ? "+" : ""}${(realReturn * 100).toFixed(2)}% / yr`;
        const shortName = rule?.shortLabel ?? id.toUpperCase();
        const color = rule?.color ?? "#64748B";

        return (
          <div
            key={id}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-pill border text-xs font-semibold ${
              beats
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                : "border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-200"
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <span className="font-bold text-body">{shortName}</span>
            <span className="tabular-nums">{realPct}</span>
            <span className="inline-flex items-center gap-1 border-l border-current/20 pl-2">
              {beats ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Beats inflation</span>
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Loses purchasing power</span>
                </>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
};
