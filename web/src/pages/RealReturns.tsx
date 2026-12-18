import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, ArrowRight, Lightbulb, Sliders } from "lucide-react";
import {
  calculateFisherRealReturn,
  calculateRealValue,
  getDefaultRates,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";

export const RealReturns: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  const [principal, setPrincipal] = useState<number>(500000);
  const [nominalRate, setNominalRate] = useState<number>(7.1);
  const [taxSlab, setTaxSlab] = useState<number>(0.3);
  const [inflation, setInflation] = useState<number>(defaults.inflation);
  const [years, setYears] = useState<number>(5);

  // Math
  const effectiveTaxRate = taxSlab * 1.04; // including 4% cess
  const postTaxRate = (nominalRate / 100) * (1 - effectiveTaxRate);
  const grossInterest = principal * Math.pow(1 + nominalRate / 100, years) - principal;
  const postTaxInterest = grossInterest * (1 - effectiveTaxRate);
  const postTaxMaturity = principal + postTaxInterest;
  const realValue = calculateRealValue(postTaxMaturity, inflation, years * 12);
  const realPurchasingPowerGain = realValue - principal;
  const fisherRealRate = calculateFisherRealReturn(postTaxRate, inflation);

  const isRealPositive = realPurchasingPowerGain >= 0;

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 mb-1">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Reality Check Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Real Returns Deep Dive
          </h1>
          <p className="text-sm text-muted mt-1">
            Strip away nominal illusions. Calculate your true post-tax, inflation-adjusted wealth growth.
          </p>
        </div>

        <Link
          to={`/compare?lumpsum=${principal}&monthly=0&years=${years}&taxSlab=${taxSlab}&inflation=${inflation}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Open Master Comparator</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Inputs */}
        <div className="lg:col-span-5 rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Sliders className="w-4 h-4 text-primary dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-body uppercase tracking-wider">Parameters</h2>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="rr-principal" className="text-xs font-semibold text-body">
                Investment Amount
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
                <input
                  id="rr-principal"
                  type="text"
                  value={formatIndianGrouping(principal)}
                  onChange={(e) => setPrincipal(Math.max(1000, parseINR(e.target.value)))}
                  className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums"
                />
              </div>
            </div>
            <input
              type="range"
              min="10000"
              max="5000000"
              step="25000"
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="rr-nom-rate" className="text-xs font-semibold text-body">
                Nominal Gross Rate (% p.a.)
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="rr-nom-rate"
                  type="number"
                  step="0.1"
                  min="1"
                  max="25"
                  value={nominalRate}
                  onChange={(e) => setNominalRate(Number(e.target.value))}
                  className="w-16 px-2 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums"
                />
                <span className="text-xs text-muted font-semibold">%</span>
              </div>
            </div>
            <input
              type="range"
              min="3"
              max="18"
              step="0.1"
              value={nominalRate}
              onChange={(e) => setNominalRate(Number(e.target.value))}
              className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-body">Tenure</label>
                <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                  {years} Yrs
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="rr-tax-slab" className="text-xs font-semibold text-body">
                  Tax Bracket
                </label>
                <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                  {(taxSlab * 100).toFixed(0)}%
                </span>
              </div>
              <select
                id="rr-tax-slab"
                value={taxSlab}
                onChange={(e) => setTaxSlab(Number(e.target.value))}
                className="w-full text-xs font-medium py-1.5 px-2 rounded-control border border-border bg-page text-body"
              >
                <option value={0.0}>0% Slab</option>
                <option value={0.1}>10% Slab</option>
                <option value={0.2}>20% Slab</option>
                <option value={0.3}>30% Slab</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-body">CPI Inflation</label>
              <span className="text-xs font-bold text-red-600 dark:text-red-400 tabular-nums">
                {inflation.toFixed(1)}% / yr
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="12"
              step="0.5"
              value={inflation}
              onChange={(e) => setInflation(Number(e.target.value))}
              className="w-full accent-red-600 h-1.5 bg-page rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Right Output Decomposition */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                1. Headline Gain
              </span>
              <div className="text-xl font-bold text-body tabular-nums">
                {formatINR(Math.round(grossInterest))}
              </div>
              <span className="text-xs text-muted">What advertisements quote</span>
            </div>

            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">
                2. Post-Tax Gain
              </span>
              <div className="text-xl font-bold text-body tabular-nums">
                {formatINR(Math.round(postTaxInterest))}
              </div>
              <span className="text-xs text-amber-600">
                -{formatCompactINR(grossInterest - postTaxInterest)} tax friction
              </span>
            </div>

            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                3. Real Wealth Delta
              </span>
              <div className={`text-xl font-extrabold tabular-nums ${isRealPositive ? "text-emerald-600" : "text-red-600"}`}>
                {formatINR(Math.round(realPurchasingPowerGain), { sign: true })}
              </div>
              <span className={`text-xs font-semibold ${isRealPositive ? "text-emerald-600" : "text-red-600"}`}>
                {(fisherRealRate * 100).toFixed(2)}%/yr real rate
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-card border border-border bg-page space-y-4">
            <div className="flex items-center gap-2 text-primary dark:text-indigo-400">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-body">
                The Fisher Equation In Practice
              </h3>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Standard financial economics defines true purchasing power growth through the exact Fisher relationship:
              <code className="block bg-card p-2 rounded border border-border mt-1.5 font-mono text-body text-[11px]">
                1 + r_real = (1 + r_nominal × (1 - tax)) ÷ (1 + inflation)
              </code>
              When your post-tax return falls below the domestic CPI benchmark, your capital experiences silent purchasing erosion even though your nominal account statement shows positive compounding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
