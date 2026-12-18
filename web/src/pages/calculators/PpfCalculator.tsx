import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  ShieldCheck,
  Sliders,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from "lucide-react";
import {
  ppf,
  getDefaultRates,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";

export const PpfCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  // 1. Inputs
  const [annualDeposit, setAnnualDeposit] = useState<number>(150000);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [inflation, setInflation] = useState<number>(defaults.inflation);

  const [tableExpanded, setTableExpanded] = useState<boolean>(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // PPF deposit is capped at ₹1,50,000 / year
  const isCapped = annualDeposit > 150000;
  const effectiveAnnualDeposit = Math.min(annualDeposit, 150000);
  const monthlyEquivalent = effectiveAnnualDeposit / 12;

  // 2. Calculation using Engine
  const result = useMemo(() => {
    return ppf({
      initialLumpsum: 0,
      monthlyDeposit: monthlyEquivalent,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, tenureYears) * 12,
      annualRate: defaults.rates.ppf,
      annualInflationRate: inflation,
    });
  }, [monthlyEquivalent, tenureYears, defaults.rates.ppf, inflation]);

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Donut chart breakdown - exact mutually exclusive partition of Headline Value
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real Capital Preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real Wealth Gain", value: realGain, color: "#7C3AED" }] : []),
      ...(inflationLost > 0 ? [{ name: "Inflation Erosion", value: inflationLost, color: "#DC2626" }] : []),
    ];
  }, [summary]);

  // Year-by-year subsampled series
  const yearlySeries = useMemo(() => {
    const list = [];
    for (let y = 1; y <= tenureYears; y++) {
      const mIdx = y * 12;
      const pt = result.series[mIdx];
      if (pt) {
        list.push({
          year: y,
          invested: pt.invested,
          headline: pt.headlineValue,
          postTax: pt.postTaxValue,
          real: pt.realValue,
        });
      }
    }
    return list;
  }, [result.series, tenureYears]);

  // Compare CTA prefilled URL
  const compareUrl = `/compare?lumpsum=0&monthly=${monthlyEquivalent}&years=${tenureYears}&stepUp=0&inflation=${inflation}`;

  const faqs = [
    {
      q: "What does EEE (Exempt-Exempt-Exempt) tax status mean for PPF?",
      a: "PPF holds the highest statutory tax protection in India: (1) Investments up to ₹1,50,000/yr are tax-deductible under Section 80C, (2) Accrued interest is 100% tax-exempt every year, and (3) Maturity proceeds are completely exempt from income tax.",
    },
    {
      q: "Can I deposit more than ₹1,50,000 per financial year in PPF?",
      a: "No. The Public Provident Fund Scheme, 2019 sets a strict statutory cap of ₹1,50,000 per financial year across all PPF accounts held by an individual (including accounts opened on behalf of minors). Any excess deposit is rejected and will not earn interest.",
    },
    {
      q: "Can I extend my PPF account after the mandatory 15-year lock-in?",
      a: "Yes. After completing 15 years, you can extend your PPF account in blocks of 5 years indefinitely, either with continued fresh contributions or simply retaining the accumulated balance to compound tax-free.",
    },
    {
      q: "How does the annual PPF interest cycle operate?",
      a: "PPF interest is calculated monthly on the lowest balance between the 5th and the end of each calendar month, but is credited to the account once a year on March 31st.",
    },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-instrument-ppf mb-1">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Sovereign Guaranteed
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Public Provident Fund (PPF) Calculator
          </h1>
          <p className="text-sm text-muted mt-1">
            15-year sovereign lock-in, annual compounding, and 100% tax-free EEE status with ₹1.5L statutory ceiling.
          </p>
        </div>

        <Link
          to={compareUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Compare with SIP &amp; FD</span>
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
                  PPF Parameters
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-instrument-ppf bg-purple-500/10 px-2 py-0.5 rounded-pill">
                EEE Tax-Free
              </span>
            </div>

            {/* Annual Deposit Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="ppf-deposit" className="text-xs font-semibold text-body">
                  Annual Deposit (₹/yr)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
                  <input
                    id="ppf-deposit"
                    type="text"
                    value={formatIndianGrouping(annualDeposit)}
                    onChange={(e) => setAnnualDeposit(Math.max(500, parseINR(e.target.value)))}
                    className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary tabular-nums"
                  />
                </div>
              </div>
              <input
                type="range"
                min="500"
                max="250000"
                step="5000"
                value={annualDeposit}
                onChange={(e) => setAnnualDeposit(Number(e.target.value))}
                className="w-full accent-instrument-ppf h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                {[25000, 50000, 100000, 150000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAnnualDeposit(val)}
                    className={`px-2 py-0.5 rounded-pill text-[11px] font-medium transition-colors shrink-0 ${
                      annualDeposit === val
                        ? "bg-instrument-ppf text-white font-semibold"
                        : "bg-page text-muted hover:text-body border border-border"
                    }`}
                  >
                    {formatCompactINR(val)}
                  </button>
                ))}
              </div>

              {isCapped && (
                <div className="p-2.5 rounded bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5 leading-snug">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    PPF statutory cap is ₹1,50,000 per financial year. Excess {formatCompactINR(annualDeposit - 150000)} is rejected and does not accrue interest.
                  </span>
                </div>
              )}
            </div>

            {/* Notified Interest Rate (Non-editable) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-body block">
                Govt Notified Rate
              </label>
              <div className="flex items-center justify-between p-2.5 rounded-control bg-page border border-border">
                <span className="text-xs font-bold text-purple-700 dark:text-purple-300 tabular-nums">
                  {defaults.rates.ppf}% p.a. (Yearly Compounding)
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-pill bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold border border-purple-500/20">
                  Gazette Notified
                </span>
              </div>
              <p className="text-[10px] text-muted leading-tight">
                Notified by the Ministry of Finance for the Oct-Dec 2026 quarter.
              </p>
            </div>

            {/* Tenure Selection (15 to 30 years) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-body">Tenure</label>
                <span className="text-xs font-bold text-instrument-ppf tabular-nums">
                  {tenureYears} Years ({tenureYears * 12} Months)
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="30"
                step="5"
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-instrument-ppf h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-muted">
                <span>15y (Statutory)</span>
                <span>20y (+1 Block)</span>
                <span>25y (+2 Blocks)</span>
                <span>30y</span>
              </div>
            </div>
          </div>

          {/* Reality Check Card: Inflation */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-body uppercase tracking-wider pb-1 border-b border-border">
              Reality Check (Inflation Anchor)
            </h3>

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
              <p className="text-[10px] text-muted">
                PPF interest is 100% tax-free, so inflation is the only eroding factor on your sovereign corpus.
              </p>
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
                Total Deposited
              </span>
              <div className="text-lg sm:text-xl font-bold text-body tabular-nums">
                {formatINR(Math.round(summary.totalInvested))}
              </div>
              <span className="text-[11px] text-muted">{tenureYears} annual tranches</span>
            </div>

            {/* Headline Maturity Value */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Tax-Free Maturity
              </span>
              <div className="text-lg sm:text-xl font-bold text-instrument-ppf tabular-nums">
                {formatINR(Math.round(summary.headlineValue))}
              </div>
              <span className="text-[11px] text-emerald-600 font-medium">₹0 Tax Deducted (EEE)</span>
            </div>

            {/* Total Tax Saved */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Tax Drag Saved
              </span>
              <div className="text-lg sm:text-xl font-bold text-emerald-600 tabular-nums">
                {formatCompactINR(Math.round(summary.headlineProfit * 0.312))}
              </div>
              <span className="text-[11px] text-muted">vs 30% tax slab</span>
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
                <span>{(summary.realReturn * 100).toFixed(1)}%/yr real</span>
              </span>
            </div>
          </div>

          {/* Donut Visualizer Card */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-body">
                  Sovereign Corpus Composition &amp; Inflation Deflation
                </h3>
                <p className="text-xs text-muted">
                  Pure sovereign compounding without any tax drag friction
                </p>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-pill bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                100% Tax-Free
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
                  <span className="text-[10px] font-bold uppercase text-muted">Real Rate</span>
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
                  Year-by-Year PPF Growth &amp; Real Wealth Schedule
                </h3>
                <p className="text-xs text-muted">
                  Inspect annual deposit balances, sovereign interest accruals, and CPI purchasing power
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
                      <th className="py-2.5 px-3">Deposited</th>
                      <th className="py-2.5 px-3 text-instrument-ppf">Tax-Free Maturity</th>
                      <th className="py-2.5 px-3 text-right">Real Value (Today&apos;s ₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border tabular-nums font-medium text-body">
                    {yearlySeries.map((row) => (
                      <tr key={row.year} className="hover:bg-page transition-colors">
                        <td className="py-2 px-3 font-semibold">Year {row.year}</td>
                        <td className="py-2 px-3 text-muted">{formatINR(Math.round(row.invested))}</td>
                        <td className="py-2 px-3 font-semibold text-purple-700 dark:text-purple-400">
                          {formatINR(Math.round(row.headline))}
                        </td>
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
              Frequently Asked Questions (Public Provident Fund)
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
              <h4 className="text-base font-bold text-white">Compare PPF with Equity SIP &amp; Bank FD</h4>
              <p className="text-xs text-primary-fg/80">
                Evaluate whether 100% tax-free safety beats long-term equity market compounding.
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
