import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  LineChart,
  Sliders,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from "lucide-react";
import {
  sip,
  getDefaultRates,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";

export const SipCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  // 1. Inputs
  const [monthly, setMonthly] = useState<number>(10000);
  const [rate, setRate] = useState<number>(defaults.rates.sip);
  const [years, setYears] = useState<number>(10);
  const [stepUp, setStepUp] = useState<number>(10);
  const [planType, setPlanType] = useState<"direct" | "regular">("direct");
  const [taxSlab, setTaxSlab] = useState<number>(0.3);
  const [inflation, setInflation] = useState<number>(defaults.inflation);

  const [tableExpanded, setTableExpanded] = useState<boolean>(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const expenseRatio = planType === "direct" ? defaults.expenseRatioDefaults.direct : defaults.expenseRatioDefaults.regular;

  // 2. Calculation using Engine
  const result = useMemo(() => {
    return sip({
      initialLumpsum: 0,
      monthlyDeposit: monthly,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, years) * 12,
      annualRate: rate,
      stepUpPercentage: stepUp,
      expenseRatio,
      investorTaxSlabRate: taxSlab,
      annualInflationRate: inflation,
    });
  }, [monthly, years, rate, stepUp, expenseRatio, taxSlab, inflation]);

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
      ...(realGain > 0 ? [{ name: "Real Wealth Gain", value: realGain, color: "#16A34A" }] : []),
      ...(ltcgTax > 0 ? [{ name: "Sec 112A LTCG Tax", value: ltcgTax, color: "#D97706" }] : []),
      ...(inflationLost > 0 ? [{ name: "Inflation Erosion", value: inflationLost, color: "#DC2626" }] : []),
    ];
  }, [summary]);

  // Year-by-year subsampled series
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
  const compareUrl = `/compare?lumpsum=0&monthly=${monthly}&years=${years}&stepUp=${stepUp}&taxSlab=${taxSlab}&inflation=${inflation}&rate_sip=${rate}`;

  const faqs = [
    {
      q: "What are the new equity LTCG & STCG tax rules under Finance Act 2024?",
      a: "Effective 23 July 2024, Long-Term Capital Gains (LTCG) on listed equity mutual funds held for more than 12 months are taxed at 12.5% (increased from 10%) on gains exceeding the higher statutory threshold of ₹1,25,000 per financial year. Short-Term Capital Gains (STCG) on units held for 12 months or less are taxed at 20% plus 4% cess.",
    },
    {
      q: "How does the annual Step-Up feature accelerate wealth accumulation?",
      a: "An annual step-up (e.g., 10%) automatically increases your monthly SIP contribution every 12 months to align with career salary increments. Compounding on stepped-up contributions produces an exponentially larger terminal corpus than a flat fixed SIP.",
    },
    {
      q: "Direct Plan vs Regular Plan: How much difference does 1% expense ratio make?",
      a: "A 1.0% difference in expense ratio between Regular and Direct mutual fund plans compounds silently over 15 to 20 years, often stripping away 15% to 22% of your entire final corpus in distributor commissions.",
    },
    {
      q: "Are mutual fund returns guaranteed?",
      a: "No. Mutual funds are market-linked instruments and do not offer guaranteed returns. 12% is an editable illustrative benchmark representing long-term Indian equity indices (Nifty 50 / BSE Sensex).",
    },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-instrument-sip mb-1">
            <LineChart className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Market-Linked Wealth
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Mutual Fund SIP Calculator
          </h1>
          <p className="text-sm text-muted mt-1">
            Disciplined monthly equity investing with Step-Up compounding and Finance Act 2024 Sec 112A LTCG tax.
          </p>
        </div>

        <Link
          to={compareUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Compare with FD &amp; PPF</span>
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
                  SIP Parameters
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-instrument-sip bg-green-500/10 px-2 py-0.5 rounded-pill">
                Sec 112A LTCG
              </span>
            </div>

            {/* Monthly Investment */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="sip-monthly" className="text-xs font-semibold text-body">
                  Monthly Contribution
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
                  <input
                    id="sip-monthly"
                    type="text"
                    value={formatIndianGrouping(monthly)}
                    onChange={(e) => setMonthly(Math.max(500, parseINR(e.target.value)))}
                    className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary tabular-nums"
                  />
                </div>
              </div>
              <input
                type="range"
                min="500"
                max="150000"
                step="1000"
                value={monthly}
                onChange={(e) => setMonthly(Number(e.target.value))}
                className="w-full accent-instrument-sip h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                {[2500, 5000, 10000, 25000, 50000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMonthly(val)}
                    className={`px-2 py-0.5 rounded-pill text-[11px] font-medium transition-colors shrink-0 ${
                      monthly === val
                        ? "bg-instrument-sip text-white font-semibold"
                        : "bg-page text-muted hover:text-body border border-border"
                    }`}
                  >
                    {formatCompactINR(val)}
                  </button>
                ))}
              </div>
            </div>

            {/* Expected Return Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="sip-rate" className="text-xs font-semibold text-body">
                  Expected Return (% p.a.)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="sip-rate"
                    type="number"
                    step="0.5"
                    min="1"
                    max="30"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-16 px-2 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums text-green-700 dark:text-green-400"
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
                className="w-full accent-instrument-sip h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-muted">
                <span>8% (Conservative)</span>
                <span>12% (Nifty Index)</span>
                <span>15% (Aggressive)</span>
              </div>
            </div>

            {/* Tenure & Annual Step-Up */}
            <div className="grid grid-cols-2 gap-3">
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
                  max="30"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-instrument-sip h-1.5 bg-page rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-body">Annual Step-up</label>
                  <span className="text-xs font-bold text-instrument-sip tabular-nums">
                    {stepUp}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={stepUp}
                  onChange={(e) => setStepUp(Number(e.target.value))}
                  className="w-full accent-instrument-sip h-1.5 bg-page rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Direct vs Regular Plan Toggle */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-body">Mutual Fund Plan</label>
                <span className="text-[10px] text-muted">TER: {expenseRatio}%</span>
              </div>
              <div className="grid grid-cols-2 gap-2 p-1 bg-page rounded-control border border-border text-center">
                <button
                  type="button"
                  onClick={() => setPlanType("direct")}
                  className={`py-1.5 text-xs font-semibold rounded transition-colors ${
                    planType === "direct"
                      ? "bg-instrument-sip text-white shadow-xs"
                      : "text-muted hover:text-body"
                  }`}
                >
                  Direct Plan (0.5%)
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
                  Regular Plan (1.5%)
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
                <label htmlFor="sip-tax-slab" className="text-xs font-semibold text-body">
                  Your Income Tax Slab
                </label>
                <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                  {(taxSlab * 100).toFixed(0)}% Slab
                </span>
              </div>
              <select
                id="sip-tax-slab"
                value={taxSlab}
                onChange={(e) => setTaxSlab(Number(e.target.value))}
                className="w-full text-xs font-medium py-2 px-3 rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary"
              >
                <option value={0.0}>0% Slab (Zero tax)</option>
                <option value={0.05}>5% Slab</option>
                <option value={0.1}>10% Slab</option>
                <option value={0.15}>15% Slab</option>
                <option value={0.2}>20% Slab</option>
                <option value={0.3}>30% Slab</option>
              </select>
              <p className="text-[10px] text-muted">
                Note: Equity long-term gains are taxed at 12.5% beyond the ₹1.25L exemption, regardless of income slab.
              </p>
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
              <span className="text-[11px] text-muted">{years * 12} monthly installments</span>
            </div>

            {/* Headline Maturity Value */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Pre-Tax Corpus
              </span>
              <div className="text-lg sm:text-xl font-bold text-instrument-sip tabular-nums">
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
                <span>{(summary.realReturn * 100).toFixed(1)}%/yr real XIRR</span>
              </span>
            </div>
          </div>

          {/* Donut Visualizer Card */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-body">
                  Corpus Composition &amp; Friction Breakdown
                </h3>
                <p className="text-xs text-muted">
                  Net capital gains vs Finance Act 2024 LTCG tax and CPI deflation
                </p>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-pill bg-page border border-border text-muted">
                {rate}% CAGR • {stepUp}% Step-up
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
                  <span className="text-[10px] font-bold uppercase text-muted">Real XIRR</span>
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
                  Year-by-Year Growth Trajectory &amp; Tax Impact
                </h3>
                <p className="text-xs text-muted">
                  Annual investment increments, market appreciation, and inflation discounting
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
                      <th className="py-2.5 px-3">Invested</th>
                      <th className="py-2.5 px-3 text-instrument-sip">Pre-Tax Value</th>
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
                        <td className="py-2 px-3 font-semibold text-green-700 dark:text-green-400">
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

          {/* "How this is calculated" Accordion */}
          <div className="rounded-card border border-border bg-page p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-primary dark:text-indigo-400">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-body">
                How GrowWise Calculates Equity SIP Wealth
              </h3>
            </div>

            <div className="space-y-3 text-xs text-muted leading-relaxed">
              <p>
                <strong>1. Lot-Based Unit Tracking:</strong> Every monthly installment is modeled as a discrete lot. Compounding is computed at monthly intervals with net CAGR rate adjusted for scheme expense ratios (TER):
                <code className="block bg-card p-2 rounded border border-border mt-1 font-mono text-[11px] text-body">
                  Effective Monthly Rate = [ (1 + Rate - TER)^(1/12) ] - 1
                </code>
              </p>
              <p>
                <strong>2. Section 112A Statutory Taxation:</strong> Units held over 12 months qualify for Long-Term Capital Gains. The statutory annual exemption of ₹1,25,000 is applied, and excess gains are taxed at 12.5% plus 4% cess. Units held &le; 12 months are taxed under Section 111A at 20% flat.
              </p>
              <p>
                <strong>3. Real Purchasing Power:</strong> Real return is determined via the Fisher equation:
                <code className="block bg-card p-2 rounded border border-border mt-1 font-mono text-[11px] text-body">
                  Real Return = [ (1 + Post-Tax XIRR) / (1 + Inflation) ] - 1
                </code>
              </p>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-body uppercase tracking-wider">
              Frequently Asked Questions (Mutual Fund SIP)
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
              <h4 className="text-base font-bold text-white">Compare this SIP against Bank FD &amp; PPF</h4>
              <p className="text-xs text-primary-fg/80">
                Visualize how much higher your purchasing power is compared to safe debt options.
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
