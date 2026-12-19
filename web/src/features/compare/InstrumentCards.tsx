import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCompactINR, formatINR, getInstrumentRule } from "@growwise/engine";
import type { CalculationResult, CompareResult } from "@growwise/engine";
import type { CompareViewMode } from "./useCompareState";

export interface InstrumentCardsProps {
  selectedInstruments: string[];
  results: CompareResult["results"];
  viewMode: CompareViewMode;
  taxSlab: number;
}

export const InstrumentCards: React.FC<InstrumentCardsProps> = ({
  selectedInstruments,
  results,
  viewMode,
  taxSlab,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {selectedInstruments.map((instId) => {
        const res = results[instId];
        if (!res) return null;
        return (
          <InstrumentScorecard key={instId} result={res} viewMode={viewMode} taxSlab={taxSlab} />
        );
      })}
    </div>
  );
};

interface ScorecardProps {
  result: CalculationResult;
  viewMode: CompareViewMode;
  taxSlab: number;
}

const InstrumentScorecard: React.FC<ScorecardProps> = ({ result, taxSlab }) => {
  const { summary, instrumentId, label } = result;
  const rule = getInstrumentRule(instrumentId);

  const isRealGain = summary.realProfit >= 0;
  const realColor = isRealGain
    ? "text-emerald-700 dark:text-emerald-400"
    : "text-red-700 dark:text-red-400";
  const borderColor =
    instrumentId === "fd"
      ? "border-instrument-fd/40"
      : instrumentId === "rd"
        ? "border-instrument-rd/40"
        : instrumentId === "sip"
          ? "border-instrument-sip/40"
          : "border-instrument-ppf/40";

  const total = summary.headlineValue > 0 ? summary.headlineValue : 1;
  const investedPct = Math.min(100, (summary.totalInvested / total) * 100);
  const gainPct = Math.max(0, (summary.headlineProfit / total) * 100);
  const taxPct = Math.max(0, (summary.taxImpact / total) * 100);

  return (
    <div
      className={`p-5 rounded-card border bg-card shadow-sm space-y-4 ${borderColor} relative overflow-hidden`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted block">
            {rule?.riskLevel === "high"
              ? "Market Linked"
              : rule?.riskLevel === "very_low"
                ? "DICGC Insured"
                : "Sovereign"}
          </span>
          <h4 className="text-base font-bold text-body leading-tight">{label}</h4>
          <span className="text-xs text-muted">
            {instrumentId === "ppf"
              ? "EEE 100% Tax-Free"
              : instrumentId === "sip"
                ? "12.5% LTCG above ₹1.25L"
                : `Taxed at ${(taxSlab * 100).toFixed(0)}% slab rate`}
          </span>
        </div>

        <span
          className={`text-xs px-2 py-0.5 rounded-pill font-semibold border ${
            rule?.riskLevel === "high"
              ? "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
              : rule?.riskLevel === "very_low"
                ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
                : "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
          }`}
        >
          {rule?.riskLevel === "high"
            ? "High Risk"
            : rule?.riskLevel === "very_low"
              ? "Low Risk"
              : "Sovereign"}
        </span>
      </div>

      {/* Real Purchasing Power (Today's Money) */}
      <div className="space-y-0.5">
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-extrabold tabular-nums ${realColor}`}>
            {formatCompactINR(summary.realValue)}
          </span>
          <span className="text-xs text-muted font-medium">in today&apos;s money</span>
        </div>
        <div className={`flex items-center gap-1 text-xs font-semibold ${realColor} tabular-nums`}>
          {isRealGain ? (
            <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {isRealGain ? "+" : ""}
            {formatCompactINR(summary.realProfit)} ({(summary.realReturn * 100).toFixed(1)}%/yr
            real)
          </span>
        </div>
      </div>

      {/* Mini Waterfall Journey Bar */}
      {summary.rejectedDeposits > 0 && (
        <div className="p-2.5 rounded-control bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 tabular-nums">
          Cap applied: <strong>{formatINR(Math.round(summary.rejectedDeposits))}</strong> rejected
          above the ₹1.5L yearly limit.
        </div>
      )}
      <div className="p-3 rounded-control bg-page space-y-2 border border-border">
        <div className="flex items-center justify-between text-xs font-bold text-muted uppercase tracking-wider">
          <span>Corpus Journey Breakdown</span>
          <span>{isRealGain ? "Wealth Creator" : "Purchasing Power Drag"}</span>
        </div>

        <div className="w-full h-2 rounded-full overflow-hidden flex bg-border">
          <div
            className="h-full bg-slate-500"
            style={{ width: `${investedPct}%` }}
            title="Invested"
          ></div>
          <div
            className="h-full bg-emerald-500"
            style={{ width: `${gainPct}%` }}
            title="Gross Gain"
          ></div>
          <div
            className="h-full bg-amber-500"
            style={{ width: `${taxPct}%` }}
            title="Tax Drag"
          ></div>
        </div>

        <div className="grid grid-cols-4 gap-1 text-xs tabular-nums">
          <div>
            <span className="text-muted block">Invested</span>
            <strong className="text-body font-semibold">
              {formatCompactINR(summary.totalInvested)}
            </strong>
          </div>
          <div>
            <span className="text-muted block">Gross</span>
            <strong className="text-emerald-700 dark:text-emerald-400 font-semibold">
              +{formatCompactINR(summary.headlineProfit)}
            </strong>
          </div>
          <div>
            <span className="text-muted block">Tax Drag</span>
            <strong className="text-amber-700 dark:text-amber-400 font-semibold">
              -{formatCompactINR(summary.taxImpact)}
            </strong>
          </div>
          <div>
            <span className="text-muted block">Real Base</span>
            <strong className={`font-semibold ${realColor}`}>
              {formatCompactINR(summary.realValue)}
            </strong>
          </div>
        </div>
      </div>

      {/* Bottom strip: Headline & Post-Tax */}
      <div className="flex items-center justify-between text-xs text-muted pt-2 border-t border-border tabular-nums">
        <span>
          Headline:{" "}
          <strong className="text-body font-semibold">
            {formatCompactINR(summary.headlineValue)}
          </strong>
        </span>
        <span>
          Post-Tax:{" "}
          <strong className="text-body font-semibold">
            {formatCompactINR(summary.postTaxValue)}
          </strong>
        </span>
      </div>
    </div>
  );
};
