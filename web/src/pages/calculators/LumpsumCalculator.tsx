import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Sliders,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from "lucide-react";
import {
  lumpsum,
  getDefaultRates,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";

export const LumpsumCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  // 1. Inputs
  const [deposit, setDeposit] = useState<number>(100000);
  const [rate, setRate] = useState<number>(defaults.rates.lumpsum);
  const [years, setYears] = useState<number>(10);
  const [planType, setPlanType] = useState<"direct" | "regular">("direct");
  const [taxSlab, setTaxSlab] = useState<number>(0.3);
  const [inflation, setInflation] = useState<number>(defaults.inflation);

  const [tableExpanded, setTableExpanded] = useState<boolean>(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const expenseRatio = planType === "direct" ? defaults.expenseRatioDefaults.direct : defaults.expenseRatioDefaults.regular;

  // 2. Calculation using Engine
  const result = useMemo(() => {
    return lumpsum({
      initialLumpsum: deposit,
      monthlyDeposit: 0,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, years) * 12,
      annualRate: rate,
      expenseRatio,
      investorTaxSlabRate: taxSlab,
      annualInflationRate: inflation,
    });
  }, [deposit, years, rate, expenseRatio, taxSlab, inflation]);

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Donut chart breakdown - exact mutually exclusive partition of Headline Value
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const ltcgTax = Math.max(0, summary.taxImpact);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real Capital Preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real Wealth Gain", value: realGain, color: "#4F46E5" }] : []),
      ...(ltcgTax > 0 ? [{ name: "Sec 112A LTCG Tax", value: ltcgTax, color: "#D97706" }] : []),
      ...(inflationLost > 0 ? [{ name: "Inflation Erosion", value: inflationLost, color: "#DC2626" }] : []),
    ];
  }, [summary]);

  // Year-by-year series
  const yearlySeries = useMemo(() => {
    const list = [];
    for (let y = 1; y <= years; y++) {
      const mIdx = y * 12;
      const pt = result.series[mIdx];
      if (pt) {
        list.push({
          year: y,
          invested: pt.invested,
          headline: pt.headlineValue,
          postTax: pt.postTaxValue,
          real: pt.realValue,
          taxPaid: pt.headlineValue - pt.postTaxValue,
        });
      }
    }
    return list;
  }, [result.series, years]);

  // Compare CTA prefilled URL
  const compareUrl = `/compare?lumpsum=${deposit}&monthly=0&years=${years}&stepUp=0&taxSlab=${taxSlab}&inflation=${inflation}&rate_sip=${rate}`;

  const faqs = [
    {
      q: "How does one-time lumpsum mutual fund compounding work?",
      a: "Unlike recurring monthly SIPs, an upfront lumpsum starts compounding its entire capital from Day 1. Point-to-point compound growth allows uninterrupted compounding across the full investment horizon.",
    },
    {
      q: "What is Section 112A equity LTCG taxation on lumpsum redemptions?",
      a: "When you redeem units held for more than 12 months, your capital gain (Redemption Value - Initial Purchase) is eligible for a statutory exemption of ₹1,25,000 per financial year. Gains above this threshold are taxed at 12.5% plus 4% cess.",
    },
    {
      q: "When is Lumpsum preferable to SIP?",
      a: "Lumpsum investing is mathematically optimal when you have idle capital available and market valuations are reasonable or discounted. Over 10+ year horizons, lumpsum typically outgrows SIP because 100% of the funds compound for the entire duration.",
    },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-instrument-lumpsum mb-1">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Point-to-Point Wealth
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Equity Lumpsum Calculator
          </h1>
          <p className="text-sm text-muted mt-1">
            Compound growth on one-time equity investments with Finance Act 2024 LTCG tax and CPI deflation.
          </p>
        </div>

        <Link
          to={compareUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Compare with Bank FD</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Main 4:8 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ================= LEFT COLUMN: INPUTS (4 cols) ================= */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-primary dark:text-indigo-400" />
                <h2 className="text-sm font-bold text-body uppercase tracking-wider">
                  Lumpsum Parameters
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-instrument-lumpsum bg-indigo-500/10 px-2 py-0.5 rounded-pill">
                Compounding
              </span>
            </div>

            {/* Lumpsum Amount */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="lumpsum-amt" className="text-xs font-semibold text-body">
                  Initial Lumpsum
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
                  <input
                    id="lumpsum-amt"
                    type="text"
                    value={formatIndianGrouping(deposit)}
                    onChange={(e) => setDeposit(Math.max(1000, parseINR(e.target.value)))}
                    className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary tabular-nums"
                  />
                </div>
              </div>
              <input
                type="range"
                min="10000"
                max="5000000"
                step="25000"
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="w-full accent-instrument-lumpsum h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                {[50000, 100000, 200000, 500000, 1000000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDeposit(val)}
                    className={`px-2 py-0.5 rounded-pill text-[11px] font-medium transition-colors shrink-0 ${
                      deposit === val
                        ? "bg-instrument-lumpsum text-white font-semibold"
                        : "bg-page text-muted hover:text-body border border-border"
                    }`}
                  >
                    {formatCompactINR(val)}
                  </button>
                ))}
              </div>
            </div>

            {/* Expected CAGR */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="lumpsum-rate" className="text-xs font-semibold text-body">
                  Expected Return (% p.a.)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="lumpsum-rate"
                    type="number"
                    step="0.5"
                    min="1"
                    max="30"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-16 px-2 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums text-indigo-700 dark:text-indigo-400"
                  />
                  <span className="text-xs font-medium text-muted">%</span>
                </div>
              </div>
              <input
                type="range"
                min="6"
                max="24"
                step="0.5"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full accent-instrument-lumpsum h-1.5 bg-page rounded-lg cursor-pointer"
              />
            </div>

            {/* Horizon in Years */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-body">Tenure</label>
                <span className="text-xs font-bold text-instrument-lumpsum tabular-nums">
                  {years} Years
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-instrument-lumpsum h-1.5 bg-page rounded-lg cursor-pointer"
              />
            </div>

            {/* Direct vs Regular Plan Toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-body block">Plan Type</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-page rounded-control border border-border text-center">
                <button
                  type="button"
                  onClick={() => setPlanType("direct")}
                  className={`py-1.5 text-xs font-semibold rounded transition-colors ${
                    planType === "direct"
                      ? "bg-instrument-lumpsum text-white shadow-xs"
                      : "text-muted hover:text-body"
                  }`}
                >
                  Direct (0.5% TER)
                </button>
                <button
                  type="button"
                  onClick={() => setPlanType("regular")}
                  className={`py-1.5 text-xs font-semibold rounded transition-colors ${
                    planType === "regular"
                      ? "bg-card text-body shadow-xs font-bold"
                      : "text-muted hover:text-body"
                  }`}
                >
                  Regular (1.5% TER)
                </button>
              </div>
            </div>
          </div>

          {/* Reality Check Card: Tax & Inflation */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-body uppercase tracking-wider pb-1 border-b border-border">
              Reality Check (Tax &amp; Inflation)
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="lumpsum-tax-slab" className="text-xs font-semibold text-body">
                  Your Income Tax Slab
                </label>
                <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                  {(taxSlab * 100).toFixed(0)}% Slab
                </span>
              </div>
              <select
                id="lumpsum-tax-slab"
                value={taxSlab}
                onChange={(e) => setTaxSlab(Number(e.target.value))}
                className="w-full text-xs font-medium py-2 px-3 rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary"
              >
                <option value={0.0}>0% Slab</option>
                <option value={0.05}>5% Slab</option>
                <option value={0.1}>10% Slab</option>
                <option value={0.15}>15% Slab</option>
                <option value={0.2}>20% Slab</option>
                <option value={0.3}>30% Slab</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-body">Expected Inflation (CPI)</label>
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
        </aside>

        {/* ================= RIGHT COLUMN: OUTPUTS & GRAPHS (8 cols) ================= */}
        <section className="lg:col-span-8 space-y-6">
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {/* Total Invested */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Total Invested
              </span>
              <div className="text-lg sm:text-xl font-bold text-body tabular-nums">
                {formatINR(Math.round(summary.totalInvested))}
              </div>
              <span className="text-[11px] text-muted">One-time upfront</span>
            </div>

            {/* Headline Maturity Value */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Pre-Tax Corpus
              </span>
              <div className="text-lg sm:text-xl font-bold text-instrument-lumpsum tabular-nums">
                {formatINR(Math.round(summary.headlineValue))}
              </div>
              <span className="text-[11px] text-muted">Gross market growth</span>
            </div>

            {/* Post-Tax Value */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Post-Tax (Sec 112A)
              </span>
              <div className="text-lg sm:text-xl font-bold text-body tabular-nums">
                {formatINR(Math.round(summary.postTaxValue))}
              </div>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium tabular-nums">
                -{formatCompactINR(summary.taxImpact)} LTCG tax
              </span>
            </div>

            {/* Real Purchasing Power (Today's Money) */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Real Value (Today&apos;s ₹)
              </span>
              <div className={`text-lg sm:text-xl font-extrabold tabular-nums ${isRealPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                {formatINR(Math.round(summary.realValue))}
              </div>
              <span className={`text-[11px] font-semibold flex items-center gap-0.5 tabular-nums ${isRealPositive ? "text-emerald-600" : "text-red-600"}`}>
                {isRealPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{(summary.realReturn * 100).toFixed(1)}%/yr real CAGR</span>
              </span>
            </div>
          </div>

          {/* Donut Visualizer Card */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-body">
                  Lumpsum Wealth Anatomy &amp; Tax/Inflation Erosion
                </h3>
                <p className="text-xs text-muted">
                  Point-to-point compound wealth vs capital gains tax and CPI inflation
                </p>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-pill bg-page border border-border text-muted">
                {rate}% CAGR • {years} Years
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 h-56 relative select-none">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => formatINR(Math.round(val))}
                      contentStyle={{
                        borderRadius: "8px",
                        fontSize: "12px",
                        backgroundColor: "#0F172A",
                        color: "#FFFFFF",
                        border: "none",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-bold uppercase text-muted">Real Return</span>
                  <span className={`text-base font-bold tabular-nums ${isRealPositive ? "text-emerald-600" : "text-red-600"}`}>
                    {(summary.realReturn * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="md:col-span-6 space-y-2.5 text-xs">
                {pieData.map((slice) => (
                  <div key={slice.name} className="flex items-center justify-between p-2 rounded-control bg-page border border-border">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }}></span>
                      <span className="font-medium text-body">{slice.name}</span>
                    </div>
                    <span className="font-bold text-body tabular-nums">
                      {formatINR(Math.round(slice.value))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Year-by-Year Expandable Table */}
          <div className="rounded-card border border-border bg-card shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setTableExpanded(!tableExpanded)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-page transition-colors"
            >
              <div>
                <h3 className="text-sm font-bold text-body">
                  Year-by-Year Lumpsum Trajectory Schedule
                </h3>
                <p className="text-xs text-muted">
                  Cumulative appreciation, capital gains liability, and purchasing power
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-primary dark:text-indigo-400">
                <span>{tableExpanded ? "Hide Schedule" : "View Annual Schedule"}</span>
                {tableExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {tableExpanded && (
              <div className="border-t border-border p-4 sm:p-6 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted uppercase font-bold bg-page">
                      <th className="py-2.5 px-3">Year</th>
                      <th className="py-2.5 px-3">Principal</th>
                      <th className="py-2.5 px-3 text-instrument-lumpsum">Pre-Tax Corpus</th>
                      <th className="py-2.5 px-3 text-amber-600">LTCG Tax</th>
                      <th className="py-2.5 px-3 text-body">Post-Tax Value</th>
                      <th className="py-2.5 px-3 text-right">Real Value (Today&apos;s ₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border tabular-nums font-medium text-body">
                    {yearlySeries.map((row) => (
                      <tr key={row.year} className="hover:bg-page transition-colors">
                        <td className="py-2 px-3 font-semibold">Year {row.year}</td>
                        <td className="py-2 px-3 text-muted">{formatINR(Math.round(row.invested))}</td>
                        <td className="py-2 px-3 font-semibold text-indigo-700 dark:text-indigo-400">
                          {formatINR(Math.round(row.headline))}
                        </td>
                        <td className="py-2 px-3 text-amber-600">-{formatINR(Math.round(row.taxPaid))}</td>
                        <td className="py-2 px-3">{formatINR(Math.round(row.postTax))}</td>
                        <td className={`py-2 px-3 text-right font-bold ${row.real >= row.invested ? "text-emerald-600" : "text-red-600"}`}>
                          {formatINR(Math.round(row.real))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* FAQ Accordion */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-body uppercase tracking-wider">
              Frequently Asked Questions (Equity Lumpsum)
            </h3>
            <div className="divide-y divide-border">
              {faqs.map((faq, idx) => (
                <div key={idx} className="py-3">
                  <button
                    type="button"
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between text-left font-semibold text-xs text-body hover:text-primary dark:hover:text-indigo-400"
                  >
                    <span>{faq.q}</span>
                    <HelpCircle className="w-3.5 h-3.5 text-muted shrink-0" />
                  </button>
                  {activeFaq === idx && (
                    <p className="mt-2 text-xs text-muted leading-relaxed pr-6">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Prominent CTA */}
          <div className="p-6 rounded-card bg-primary text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-base font-bold text-white">Compare this Lumpsum against Bank FD</h4>
              <p className="text-xs text-primary-fg/80">
                See the exact gap in real purchasing power over {years} years.
              </p>
            </div>
            <Link
              to={compareUrl}
              className="px-5 py-2.5 rounded-control bg-white text-primary hover:bg-slate-100 font-bold text-xs shadow-md transition-colors shrink-0"
            >
              Open in Master Comparator
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
