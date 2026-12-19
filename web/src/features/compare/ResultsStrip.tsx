import React from "react";
import { Award } from "lucide-react";
import { formatCompactINR } from "@growwise/engine";
import type { CalculationResult, CompareResult } from "@growwise/engine";

export interface ResultsStripProps {
  verdict: CompareResult["verdict"];
  bestInstResult?: CalculationResult;
  fdResult?: CalculationResult;
  taxSlab: number;
  inflation: number;
}

export const ResultsStrip: React.FC<ResultsStripProps> = ({
  verdict,
  bestInstResult,
  fdResult,
  taxSlab,
  inflation,
}) => {
  const bestAdvantage = verdict.bestAdvantageOverFd ?? 0;
  const bestAdvantagePercent = verdict.bestAdvantagePercent ?? 0;

  return (
    <div className="p-4 sm:p-5 rounded-card bg-emerald-950 text-emerald-50 border border-emerald-800 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-control bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-500/30">
          <Award className="w-5 h-5 text-emerald-400" aria-hidden="true" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block">
            Top Wealth Preserver &amp; Generator
          </span>
          <p className="text-base sm:text-lg font-bold text-white">
            {bestInstResult?.label} delivers{" "}
            <span className="text-emerald-300 font-extrabold tabular-nums">
              {formatCompactINR(verdict.bestRealValue)}
            </span>{" "}
            real wealth
          </p>
          {fdResult && verdict.bestInstrumentId !== "fd" && (
            <p className="text-xs text-emerald-200 mt-0.5">
              Beats Bank FD by{" "}
              <strong className="text-white font-bold tabular-nums">
                +{formatCompactINR(bestAdvantage)} (+{bestAdvantagePercent.toFixed(1)}%)
              </strong>{" "}
              net of {taxSlab * 100}% tax &amp; {inflation}% inflation.
            </p>
          )}
        </div>
      </div>

      <div className="flex sm:flex-col items-baseline sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 sm:border-l border-emerald-800/80 sm:pl-5 shrink-0">
        <span className="text-xs text-emerald-300 font-medium">Net Real XIRR</span>
        <span className="text-lg font-extrabold text-white tabular-nums">
          {bestInstResult
            ? `${(bestInstResult.summary.realReturn * 100).toFixed(1)}% / yr`
            : "N/A"}
        </span>
      </div>
    </div>
  );
};
