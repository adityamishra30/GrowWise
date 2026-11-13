import React from "react";
import { Flame, AlertTriangle } from "lucide-react";
import { formatINR } from "../lib/format";

export const Inflation: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <div className="flex items-center space-x-2 text-semantic-warning mb-1">
          <Flame className="w-5 h-5 text-amber-500" />
          <span className="text-xs font-bold uppercase tracking-wider">Purchasing Erosion</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-body">
          Inflation Erosion Calculator
        </h1>
        <p className="text-sm text-muted mt-1">
          Evaluate how consumer price inflation systematically erodes the real purchasing power of
          idle savings.
        </p>
      </div>

      <div className="rounded-card border border-border bg-card p-6 space-y-4">
        <div className="flex items-center space-x-3 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-base font-bold text-body">The Silent Wealth Destroyer</h3>
        </div>
        <p className="text-sm text-muted leading-relaxed">
          At an average Indian retail inflation rate of 6% p.a., {formatINR(1000000)} saved in cash
          today will only buy {formatINR(558395)} worth of goods 10 years from now.
        </p>
      </div>

      <div className="rounded-card border border-border bg-card p-8 text-center space-y-3">
        <h3 className="text-lg font-bold text-body">Inflation Simulator (Phase 1 Target)</h3>
        <p className="text-sm text-muted max-w-md mx-auto">
          Interactive slider between 3% (RBI target lower band) and 8% (elevated CPI) to stress-test
          your wealth horizon.
        </p>
      </div>
    </div>
  );
};
