import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  Building2,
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
  fd,
  getDefaultRates,
  getBankCategories,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";
import type { PayoutMode } from "@growwise/engine";

export const FdCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const bankCategories = useMemo(() => getBankCategories(), []);

  // 1. Inputs
  const [deposit, setDeposit] = useState<number>(100000);
  const [years, setYears] = useState<number>(5);
  const [months, setMonths] = useState<number>(0);
  const [selectedBankId, setSelectedBankId] = useState<string>("private_bank");
  const [customRate, setCustomRate] = useState<number>(defaults.rates.fd);
  const [isSenior, setIsSenior] = useState<boolean>(false);
  const [payoutMode, setPayoutMode] = useState<PayoutMode>("cumulative");
  const [taxSlab, setTaxSlab] = useState<number>(0.3);
  const [inflation, setInflation] = useState<number>(defaults.inflation);

  const [tableExpanded, setTableExpanded] = useState<boolean>(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Bank selection updates rate
  const handleBankChange = (bankId: string) => {
    setSelectedBankId(bankId);
    const cat = bankCategories.find((b) => b.id === bankId);
    if (cat && cat.id !== "custom") {
      setCustomRate(cat.fdRate);
    }
  };

  const effectiveRate = customRate + (isSenior ? defaults.seniorBonus : 0);
  const totalMonths = Math.max(1, years * 12 + months);

  // 2. Calculation using Engine (pass base customRate; engine adds seniorBonus when isSeniorCitizen is true)
  const result = useMemo(() => {
    return fd({
      initialLumpsum: deposit,
      monthlyDeposit: 0,
      tenureMonths: totalMonths,
      annualRate: customRate,
      isSeniorCitizen: isSenior,
      investorTaxSlabRate: taxSlab,
      annualInflationRate: inflation,
      payoutMode,
    });
  }, [deposit, totalMonths, customRate, isSenior, taxSlab, inflation, payoutMode]);

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Donut chart breakdown - exact mutually exclusive partition of Headline Value
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const taxLost = Math.max(0, summary.taxImpact);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real Capital Preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real Profit Gain", value: realGain, color: "#2563EB" }] : []),
      ...(taxLost > 0 ? [{ name: "Tax Drag (Slab)", value: taxLost, color: "#D97706" }] : []),
      ...(inflationLost > 0 ? [{ name: "Inflation Erosion", value: inflationLost, color: "#DC2626" }] : []),
    ];
  }, [summary]);

  // Year-by-year subsampled series
  const yearlySeries = useMemo(() => {
    const list = [];
    const totalY = Math.ceil(totalMonths / 12);
    for (let y = 1; y <= totalY; y++) {
      const mIdx = Math.min(y * 12, totalMonths);
      const pt = result.series[mIdx];
      if (pt) {
        list.push({
          year: y,
          invested: pt.invested,
          headline: pt.headlineValue,
          postTax: pt.postTaxValue,
          real: pt.realValue,
          taxPaid: pt.headlineValue - pt.postTaxValue,
          realErosion: pt.postTaxValue - pt.realValue,
        });
      }
    }
    return list;
  }, [result.series, totalMonths]);

  // Compare CTA prefilled URL
  const compareUrl = `/compare?lumpsum=${deposit}&monthly=0&years=${Math.max(1, Math.round(totalMonths / 12))}&stepUp=0&taxSlab=${taxSlab}&inflation=${inflation}&senior=${isSenior}&rate_fd=${customRate}`;

  const faqs = [
    {
      q: "How does quarterly compounding work for Bank FDs in India?",
      a: "As per Reserve Bank of India (RBI) directives, domestic commercial banks compound fixed deposit interest on a quarterly basis. Every 3 months, accrued interest is credited to your principal balance, after which interest compounds on the higher accumulated balance.",
    },
    {
      q: "What is TDS under Section 194A and how is it deducted?",
      a: "Banks deduct TDS at 10% (provided PAN is registered) if total interest across all branches exceeds ₹40,000 per financial year (₹50,000 for senior citizens). However, TDS is merely an interim withholding: your final tax liability depends on your actual marginal income tax slab plus 4% Health & Education cess.",
    },
    {
      q: "Are Bank FDs insured by the Government of India?",
      a: "Deposits across all scheduled commercial banks and small finance banks are insured up to ₹5,00,000 per depositor per bank (covering principal and interest together) by the DICGC (Deposit Insurance and Credit Guarantee Corporation), an RBI subsidiary.",
    },
    {
      q: "Cumulative vs Non-Cumulative (Monthly/Quarterly Payout): Which is better?",
      a: "Cumulative FDs reinvest interest until maturity, maximizing wealth via compounding. Non-cumulative payout options (monthly or quarterly interest payouts) are ideal for retirees seeking regular cash flow, though overall compounding returns are lower.",
    },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-instrument-fd mb-1">
            <Building2 className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Safe &amp; Fixed Income
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Bank Fixed Deposit (FD) Calculator
          </h1>
          <p className="text-sm text-muted mt-1">
            RBI quarterly compounding matrix with slab-based TDS deduction and inflation erosion analysis.
          </p>
        </div>

        <Link
          to={compareUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Compare with SIP &amp; PPF</span>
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
                  Deposit Parameters
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-instrument-fd bg-blue-500/10 px-2 py-0.5 rounded-pill">
                Quarterly Comp.
              </span>
            </div>

            {/* Benchmark Category Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-body block">
                Benchmark Bank Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {bankCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleBankChange(cat.id)}
                    className={`p-2.5 text-left rounded-control border transition-all ${
                      selectedBankId === cat.id
                        ? "border-primary bg-primary/5 dark:bg-primary-fg/10"
                        : "border-border bg-page hover:bg-card"
                    }`}
                  >
                    <span className="text-xs font-medium text-body block truncate">{cat.name}</span>
                    <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                      {cat.fdRate.toFixed(1)}% p.a.
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Deposit Principal Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="fd-deposit" className="text-xs font-semibold text-body">
                  Deposit Principal
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
                  <input
                    id="fd-deposit"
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
                step="10000"
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                {[50000, 100000, 200000, 500000, 1000000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDeposit(val)}
                    className={`px-2 py-0.5 rounded-pill text-[11px] font-medium transition-colors shrink-0 ${
                      deposit === val
                        ? "bg-primary text-white font-semibold"
                        : "bg-page text-muted hover:text-body border border-border"
                    }`}
                  >
                    {formatCompactINR(val)}
                  </button>
                ))}
              </div>
            </div>

            {/* Tenure: Years + Months */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-body">Years</label>
                  <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                    {years} Yrs
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-body">Months</label>
                  <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                    {months} Mo
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="11"
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Custom Rate Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="fd-rate" className="text-xs font-semibold text-body">
                  Annual Interest Rate (%)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="fd-rate"
                    type="number"
                    step="0.05"
                    min="1"
                    max="15"
                    value={customRate}
                    onChange={(e) => {
                      setCustomRate(Number(e.target.value));
                      setSelectedBankId("custom");
                    }}
                    className="w-16 px-2 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums"
                  />
                  <span className="text-xs font-medium text-muted">%</span>
                </div>
              </div>
              <input
                type="range"
                min="3"
                max="12"
                step="0.1"
                value={customRate}
                onChange={(e) => {
                  setCustomRate(Number(e.target.value));
                  setSelectedBankId("custom");
                }}
                className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
              />
            </div>

            {/* Senior Citizen Toggle */}
            <div className="flex items-center justify-between p-3 rounded-control bg-page border border-border">
              <div>
                <span className="text-xs font-semibold text-body block">Senior Citizen (≥ 60)</span>
                <span className="text-[10px] text-muted">+{defaults.seniorBonus}% extra yield</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSenior}
                  onChange={(e) => setIsSenior(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-instrument-fd"></div>
              </label>
            </div>

            {/* Payout Frequency Toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-body block">Payout Mode</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-page rounded-control border border-border text-center">
                <button
                  type="button"
                  onClick={() => setPayoutMode("cumulative")}
                  className={`py-1 text-xs font-semibold rounded transition-colors ${
                    payoutMode === "cumulative" ? "bg-card text-body shadow-xs" : "text-muted hover:text-body"
                  }`}
                >
                  Cumulative
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMode("quarterly_payout")}
                  className={`py-1 text-xs font-semibold rounded transition-colors ${
                    payoutMode === "quarterly_payout" ? "bg-card text-body shadow-xs" : "text-muted hover:text-body"
                  }`}
                >
                  Quarterly
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMode("monthly_payout")}
                  className={`py-1 text-xs font-semibold rounded transition-colors ${
                    payoutMode === "monthly_payout" ? "bg-card text-body shadow-xs" : "text-muted hover:text-body"
                  }`}
                >
                  Monthly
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
                <label htmlFor="fd-tax-slab" className="text-xs font-semibold text-body">
                  Your Income Tax Slab
                </label>
                <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                  {(taxSlab * 100).toFixed(0)}% Slab
                </span>
              </div>
              <select
                id="fd-tax-slab"
                value={taxSlab}
                onChange={(e) => setTaxSlab(Number(e.target.value))}
                className="w-full text-xs font-medium py-2 px-3 rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary"
              >
                <option value={0.0}>0% Slab (Below threshold)</option>
                <option value={0.05}>5% Slab (5.2% with cess)</option>
                <option value={0.1}>10% Slab (10.4% with cess)</option>
                <option value={0.15}>15% Slab (15.6% with cess)</option>
                <option value={0.2}>20% Slab (20.8% with cess)</option>
                <option value={0.3}>30% Slab (31.2% with cess)</option>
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
              <span className="text-[11px] text-muted">Principal booked</span>
            </div>

            {/* Headline Maturity Value */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Pre-Tax Maturity
              </span>
              <div className="text-lg sm:text-xl font-bold text-instrument-fd tabular-nums">
                {formatINR(Math.round(summary.headlineValue))}
              </div>
              <span className="text-[11px] text-muted">Gross interest earned</span>
            </div>

            {/* Post-Tax Value */}
            <div className="p-4 rounded-card border border-border bg-card shadow-sm space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                After-Tax Maturity
              </span>
              <div className="text-lg sm:text-xl font-bold text-body tabular-nums">
                {formatINR(Math.round(summary.postTaxValue))}
              </div>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium tabular-nums">
                -{formatCompactINR(summary.taxImpact)} tax drag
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
                <span>{(summary.realReturn * 100).toFixed(1)}%/yr real</span>
              </span>
            </div>
          </div>

          {/* Donut Visualizer Card */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-body">
                  Where Your FD Rupee Goes (Erosion Breakdown)
                </h3>
                <p className="text-xs text-muted">
                  How statutory tax and CPI inflation erode your compounding interest
                </p>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-pill bg-page border border-border text-muted">
                {effectiveRate.toFixed(1)}% p.a. • {totalMonths} Months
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
                  <span className="text-[10px] font-bold uppercase text-muted">Effective Real</span>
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
                  Year-by-Year Accrual &amp; Real Purchasing Schedule
                </h3>
                <p className="text-xs text-muted">
                  Inspect annual quarterly compounding, tax withholding, and CPI deflation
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
                      <th className="py-2.5 px-3">Headline Maturity</th>
                      <th className="py-2.5 px-3 text-amber-600">Tax Drag</th>
                      <th className="py-2.5 px-3 text-body">Post-Tax Value</th>
                      <th className="py-2.5 px-3 text-right">Real Value (Today&apos;s ₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border tabular-nums font-medium text-body">
                    {yearlySeries.map((row) => (
                      <tr key={row.year} className="hover:bg-page transition-colors">
                        <td className="py-2 px-3 font-semibold">Year {row.year}</td>
                        <td className="py-2 px-3 text-muted">{formatINR(Math.round(row.invested))}</td>
                        <td className="py-2 px-3 font-semibold text-instrument-fd">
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
                How GrowWise Calculates Bank FD Returns
              </h3>
            </div>

            <div className="space-y-3 text-xs text-muted leading-relaxed">
              <p>
                <strong>1. Compounding Formula:</strong> Fixed deposits compound quarterly under standard RBI banking rules:
                <code className="block bg-card p-2 rounded border border-border mt-1 font-mono text-[11px] text-body">
                  A = P × [ 1 + (r / 4) ]^(4 × t)
                </code>
                Where <code>P</code> is initial deposit, <code>r</code> is nominal annual interest, and <code>t</code> is duration in years.
              </p>
              <p>
                <strong>2. Taxation (Section 194A):</strong> Interest is considered &ldquo;Income from Other Sources&rdquo; and taxed at your marginal slab rate plus 4% cess. A 10% TDS is deducted annually on interest accruals exceeding ₹40,000 (₹50,000 for senior citizens).
              </p>
              <p>
                <strong>3. Real Purchasing Power:</strong> We discount your net post-tax maturity value by geometric inflation:
                <code className="block bg-card p-2 rounded border border-border mt-1 font-mono text-[11px] text-body">
                  Real Value = Post-Tax Maturity ÷ (1 + Inflation)^Years
                </code>
              </p>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-body uppercase tracking-wider">
              Frequently Asked Questions (FD &amp; TDS)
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
              <h4 className="text-base font-bold text-white">Compare this FD with SIP &amp; PPF</h4>
              <p className="text-xs text-primary-fg/80">
                See exactly how much purchasing power you gain or lose by choosing Bank FD over equity mutual funds.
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
