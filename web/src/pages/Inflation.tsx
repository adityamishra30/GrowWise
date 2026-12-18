import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Flame, ArrowRight, ShieldCheck, Sliders } from "lucide-react";
import {
  calculateRealValue,
  getDefaultRates,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";

export const Inflation: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  const [initialAmount, setInitialAmount] = useState<number>(1000000);
  const [inflationRate, setInflationRate] = useState<number>(defaults.inflation);
  const [years, setYears] = useState<number>(10);

  const realValue = calculateRealValue(initialAmount, inflationRate, years * 12);
  const purchasingPowerLost = initialAmount - realValue;
  const percentageLost = ((purchasingPowerLost / initialAmount) * 100).toFixed(1);

  // Milestone benchmarks: Year 1, 3, 5, 10, 15, 20
  const milestones = [1, 3, 5, 10, 15, 20].map((y) => {
    const val = calculateRealValue(initialAmount, inflationRate, y * 12);
    return {
      year: y,
      realValue: val,
      purchasingPowerLost: initialAmount - val,
      percentageLost: (((initialAmount - val) / initialAmount) * 100).toFixed(1),
    };
  });

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-amber-500 mb-1">
            <Flame className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Purchasing Erosion Matrix
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Inflation Deflator &amp; Erosion Engine
          </h1>
          <p className="text-sm text-muted mt-1">
            Evaluate how consumer price inflation systematically erodes the real purchasing power of cash &amp; fixed income.
          </p>
        </div>

        <Link
          to={`/compare?lumpsum=${initialAmount}&monthly=0&years=${years}&inflation=${inflationRate}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Beat Inflation on Master Comparator</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Inputs */}
        <div className="lg:col-span-5 rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Sliders className="w-4 h-4 text-primary dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-body uppercase tracking-wider">
              Inflation Parameters
            </h2>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="inf-amt" className="text-xs font-semibold text-body">
                Today&apos;s Purchasing Capital
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
                <input
                  id="inf-amt"
                  type="text"
                  value={formatIndianGrouping(initialAmount)}
                  onChange={(e) => setInitialAmount(Math.max(1000, parseINR(e.target.value)))}
                  className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums"
                />
              </div>
            </div>
            <input
              type="range"
              min="50000"
              max="10000000"
              step="50000"
              value={initialAmount}
              onChange={(e) => setInitialAmount(Number(e.target.value))}
              className="w-full accent-amber-500 h-1.5 bg-page rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="inf-rate" className="text-xs font-semibold text-body">
                Annual CPI Inflation Rate (%)
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="inf-rate"
                  type="number"
                  step="0.5"
                  min="1"
                  max="15"
                  value={inflationRate}
                  onChange={(e) => setInflationRate(Number(e.target.value))}
                  className="w-16 px-2 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums text-red-600 dark:text-red-400"
                />
                <span className="text-xs text-muted font-semibold">%</span>
              </div>
            </div>
            <input
              type="range"
              min="2"
              max="12"
              step="0.5"
              value={inflationRate}
              onChange={(e) => setInflationRate(Number(e.target.value))}
              className="w-full accent-red-600 h-1.5 bg-page rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>2% (Target Floor)</span>
              <span>6% (Historical Benchmark)</span>
              <span>10% (Elevated)</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-body">Time Horizon</label>
              <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                {years} Years
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Right Output Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Future Worth in Today&apos;s Goods
              </span>
              <div className="text-2xl font-extrabold text-body tabular-nums">
                {formatINR(Math.round(realValue))}
              </div>
              <span className="text-xs text-muted">
                What {formatCompactINR(initialAmount)} buys after {years} years
              </span>
            </div>

            <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 block">
                Purchasing Power Destroyed
              </span>
              <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 tabular-nums">
                -{formatINR(Math.round(purchasingPowerLost))}
              </div>
              <span className="text-xs text-red-600 font-semibold">
                {percentageLost}% of real value evaporated
              </span>
            </div>
          </div>

          {/* Timeline Milestones Table */}
          <div className="rounded-card border border-border bg-card shadow-sm p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-body">
              Purchasing Power Decay Timeline at {inflationRate}% CPI
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted uppercase font-bold bg-page">
                    <th className="p-2.5">Horizon</th>
                    <th className="p-2.5">Real Purchasing Power</th>
                    <th className="p-2.5 text-right">Erosion Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border tabular-nums font-medium">
                  {milestones.map((m) => (
                    <tr key={m.year} className="hover:bg-page transition-colors">
                      <td className="p-2.5 font-semibold text-body">{m.year} Year{m.year > 1 ? "s" : ""}</td>
                      <td className="p-2.5 font-bold text-body">{formatINR(Math.round(m.realValue))}</td>
                      <td className="p-2.5 text-right font-bold text-red-600">-{m.percentageLost}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-card border border-border bg-page flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs text-muted leading-relaxed">
              To preserve generational wealth in India, assets must yield greater than{" "}
              <code>Inflation ÷ (1 - Tax)</code>. For an investor in the 30% slab facing 6% inflation, any instrument earning less than <strong>8.72% nominal</strong> yields a net negative real return.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
