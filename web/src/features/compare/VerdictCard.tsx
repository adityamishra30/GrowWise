import React from "react";
import { Lightbulb, Info } from "lucide-react";
import { formatCompactINR, formatINR } from "@growwise/engine";
import type { CalculationResult, CompareResult, DefaultRatesConfig } from "@growwise/engine";
import { AssumptionsStrip } from "../../components/ui";

export interface VerdictCardProps {
  calculationResult: CompareResult;
  bestInstResult?: CalculationResult;
  fdResult?: CalculationResult;
  selectedInstruments: string[];
  customRates: Record<string, number>;
  isSenior: boolean;
  defaults: DefaultRatesConfig;
  expenseRatioPct: number;
  taxSlab: number;
  inflation: number;
  stepUp: number;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({
  calculationResult,
  bestInstResult,
  fdResult,
  selectedInstruments,
  customRates,
  isSenior,
  defaults,
  expenseRatioPct,
  taxSlab,
  inflation,
  stepUp,
}) => {
  const verdict = calculationResult.verdict;
  const bestAdvantage = verdict.bestAdvantageOverFd ?? 0;

  return (
    <>
      <AssumptionsStrip
        rates={selectedInstruments
          .map((id) => {
            if (id === "fd")
              return `FD ${(customRates.fd + (isSenior ? defaults.seniorBonus : 0)).toFixed(1)}% (Illustrative)`;
            if (id === "rd")
              return `RD ${(customRates.rd + (isSenior ? defaults.seniorBonus : 0)).toFixed(1)}% (Illustrative)`;
            if (id === "sip") return `SIP ${customRates.sip.toFixed(1)}% gross (Illustrative)`;
            if (id === "ppf") return `PPF ${customRates.ppf.toFixed(1)}% (Notified)`;
            return "";
          })
          .filter(Boolean)
          .join(", ")}
        expenseRatioPct={selectedInstruments.includes("sip") ? expenseRatioPct : undefined}
        taxLabel={`${(taxSlab * 100).toFixed(0)}% slab + 4% cess (FD/RD)`}
        inflationPct={inflation}
        stepUpPct={stepUp}
        asOf={defaults.asOf}
      />
      <div className="rounded-card border border-border bg-page p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-primary dark:text-indigo-400">
          <Lightbulb className="w-5 h-5 text-amber-500" aria-hidden="true" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-body">
            What this simulation means for your wealth
          </h3>
        </div>

        <p className="text-sm text-body leading-relaxed">
          In this scenario, <strong className="font-bold">{bestInstResult?.label}</strong> delivers{" "}
          <strong className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
            {formatINR(Math.round(verdict.bestRealValue))}
          </strong>{" "}
          in today&apos;s purchasing power (
          <strong className="tabular-nums">
            {((bestInstResult?.summary.realReturn ?? 0) * 100).toFixed(2)}%/yr real
          </strong>
          ){" "}
          {fdResult && verdict.bestInstrumentId !== "fd" && (
            <span>
              ({bestAdvantage >= 0 ? "+" : ""}
              {formatCompactINR(bestAdvantage)} vs Bank FD) under these assumptions.
            </span>
          )}
        </p>

        {verdict.rankedBy === "realReturn" &&
          (calculationResult.results.ppf?.summary.rejectedDeposits ?? 0) > 0 && (
            <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-control p-2.5">
              PPF received{" "}
              <strong className="tabular-nums">
                {formatINR(Math.round(calculationResult.results.ppf.summary.rejectedDeposits))}
              </strong>{" "}
              less than the others because of the ₹1.5 lakh yearly limit, so instruments are ranked
              by real return, not final value.
            </p>
          )}

        {verdict.instrumentsLosingPurchasingPower.length > 0 && (
          <p className="text-xs text-red-700 dark:text-red-400 font-medium">
            Note:{" "}
            {verdict.instrumentsLosingPurchasingPower
              .map((i) => calculationResult.results[i]?.label)
              .join(", ")}{" "}
            fail to beat inflation after accounting for your {taxSlab * 100}% tax slab, resulting in
            negative real returns against inflation.
          </p>
        )}

        <div className="pt-2 text-xs text-muted flex items-center gap-1.5 border-t border-border">
          <Info className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
          <span>
            Over short horizons (under 3 years), market volatility can outweigh expected gains. Over
            long periods, equity has historically beaten inflation, with large year-to-year swings,
            and is not guaranteed to.
          </span>
        </div>
      </div>
    </>
  );
};
