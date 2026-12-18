import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Building2,
  LineChart,
  Coins,
  Scale,
  Percent,
  Flame,
  CheckCircle2,
  ArrowUpRight,
  Calculator,
  ChevronRight,
} from "lucide-react";
import {
  compare,
  getDefaultRates,
  formatCompactINR,
} from "@growwise/engine";

export const Home: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  // 1. Interactive Hero Mini-Calculator State
  const [heroMonthly, setHeroMonthly] = useState<number>(10000);
  const [heroYears, setHeroYears] = useState<number>(10);
  const [previewMode, setPreviewMode] = useState<"real" | "nominal">("real");

  // Dynamic calculation for hero widget
  const heroResult = useMemo(() => {
    return compare({
      initialLumpsum: 0,
      monthlyDeposit: heroMonthly,
      tenureMonths: heroYears * 12,
      stepUpPercentage: 0,
      annualInflationRate: defaults.inflation,
      investorTaxSlabRate: 0.3,
      selectedInstruments: ["fd", "sip", "ppf", "rd"],
    });
  }, [heroMonthly, heroYears, defaults.inflation]);

  const sipReal = heroResult.results.sip?.summary.realValue ?? 0;
  const fdReal = heroResult.results.fd?.summary.realValue ?? 0;
  const gap = Math.max(0, sipReal - fdReal);
  const totalInvested = heroMonthly * heroYears * 12;

  // Waitlist state for AI Advisor
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (waitlistEmail) {
      setWaitlistSubmitted(true);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* ================= 1. HERO SECTION ================= */}
      <section className="pt-4 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Mathematical Honesty in Indian Personal Finance</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-body tracking-tight leading-[1.15]">
              Stop comparing nominal numbers.{" "}
              <span className="text-emerald-600 dark:text-emerald-400 block sm:inline">
                See what you ACTUALLY keep.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
              The only Indian investment comparison engine that factors in RBI quarterly compounding, Finance Act 2024 tax slabs (12.5% LTCG &amp; 194A TDS), and real geometric CPI inflation.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/compare"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-control text-sm font-bold text-white bg-primary hover:bg-primary-hover shadow-md transition-all active:scale-[0.99]"
              >
                <span>Launch Master Comparator</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#calculators-section"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-control text-sm font-semibold text-body bg-card border border-border hover:bg-page transition-colors"
              >
                <Calculator className="w-4 h-4 text-muted" />
                <span>Explore Calculators</span>
              </a>
            </div>

            {/* Trust Points */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border/80">
              <div className="flex items-center gap-2 p-2 rounded-control bg-page border border-border/60 text-xs font-medium text-body">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Tax-Aware (FY 2026-27)</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-control bg-page border border-border/60 text-xs font-medium text-body">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Geometric CPI Adjusted</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-control bg-page border border-border/60 text-xs font-medium text-body">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>100% Client-Side Privacy</span>
              </div>
            </div>
          </div>

          {/* Right Hero Column: Interactive Mini-Calculator Card */}
          <div className="lg:col-span-5">
            <div className="rounded-card border border-border bg-card p-6 shadow-xl space-y-5 relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-sm font-bold text-body">Quick Reality Check</span>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-page border border-border text-muted">
                  30% Slab • 6% CPI
                </span>
              </div>

              {/* Slider 1: Monthly Investment */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted font-medium">Monthly Investment</span>
                  <span className="font-bold text-primary dark:text-indigo-400 tabular-nums">
                    {formatCompactINR(heroMonthly)} / mo
                  </span>
                </div>
                <input
                  type="range"
                  min="2500"
                  max="100000"
                  step="2500"
                  value={heroMonthly}
                  onChange={(e) => setHeroMonthly(Number(e.target.value))}
                  className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 2: Duration in Years */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted font-medium">Investment Horizon</span>
                  <span className="font-bold text-primary dark:text-indigo-400 tabular-nums">
                    {heroYears} Years
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[5, 10, 15].map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setHeroYears(y)}
                      className={`py-1 rounded-control text-xs font-semibold transition-colors ${
                        heroYears === y
                          ? "bg-primary text-white shadow-xs"
                          : "bg-page text-muted hover:text-body border border-border"
                      }`}
                    >
                      {y} Years
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Comparison Output Strip */}
              <div className="p-3.5 rounded-control bg-page border border-border space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted">
                  <span>Purchasing Power Delivered</span>
                  <span className="tabular-nums">Total Invested: {formatCompactINR(totalInvested)}</span>
                </div>

                <div className="space-y-2">
                  {/* Bank FD Row */}
                  <div className="flex items-center justify-between p-2 rounded-control bg-card border border-border">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-instrument-fd"></span>
                      <div>
                        <span className="text-xs font-bold text-body block leading-tight">Bank FD (7.1%)</span>
                        <span className="text-[10px] text-red-500 font-semibold tabular-nums">-1.1% real/yr</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-body tabular-nums block">
                        {formatCompactINR(fdReal)}
                      </span>
                      <span className="text-[9px] px-1 py-0.2 rounded bg-red-500/10 text-red-600 font-bold">
                        Loses Power
                      </span>
                    </div>
                  </div>

                  {/* Equity SIP Row */}
                  <div className="flex items-center justify-between p-2 rounded-control bg-card border border-emerald-500/30">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-instrument-sip"></span>
                      <div>
                        <span className="text-xs font-bold text-body block leading-tight">Equity SIP (12%)</span>
                        <span className="text-[10px] text-emerald-600 font-semibold tabular-nums">+4.8% real/yr</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums block">
                        {formatCompactINR(sipReal)}
                      </span>
                      <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/10 text-emerald-600 font-bold">
                        +{formatCompactINR(gap)} Real Gap
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mini Divergence SVG Sparkline */}
                <div className="pt-1">
                  <svg className="w-full h-10 overflow-visible" fill="none" viewBox="0 0 300 40">
                    <path d="M0,32 Q150,26 300,20" stroke="#94A3B8" strokeDasharray="3 3" strokeWidth="1.5"></path>
                    <path d="M0,32 Q150,30 300,28" stroke="#2563EB" strokeWidth="2"></path>
                    <path d="M0,32 Q150,18 300,6" stroke="#16A34A" strokeWidth="2.5"></path>
                    <circle cx="300" cy="28" fill="#2563EB" r="3"></circle>
                    <circle cx="300" cy="6" fill="#16A34A" r="3.5"></circle>
                  </svg>
                  <div className="flex justify-between text-[10px] text-muted pt-0.5">
                    <span>Year 0</span>
                    <span>Year {Math.round(heroYears / 2)}</span>
                    <span>Year {heroYears}</span>
                  </div>
                </div>
              </div>

              {/* Compare Button */}
              <Link
                to={`/compare?lumpsum=0&monthly=${heroMonthly}&years=${heroYears}&taxSlab=0.3&inflation=6`}
                className="w-full py-2.5 rounded-control bg-primary text-white font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-primary-hover transition-colors shadow-sm"
              >
                <span>Deep Dive on Master Comparator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. LIVE RATES TICKER STRIP ================= */}
      <section className="w-full rounded-card bg-page border border-border p-4 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider text-body">
              Verified Primary Benchmarks:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-pill bg-card border border-border shadow-xs">
              <span className="w-2 h-2 rounded-full bg-instrument-fd"></span>
              <span className="text-muted">Bank FD:</span>
              <strong className="text-body font-bold tabular-nums">7.10% avg</strong>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-pill bg-card border border-border shadow-xs">
              <span className="w-2 h-2 rounded-full bg-instrument-rd"></span>
              <span className="text-muted">Bank RD:</span>
              <strong className="text-body font-bold tabular-nums">6.80% avg</strong>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-pill bg-card border border-border shadow-xs">
              <span className="w-2 h-2 rounded-full bg-instrument-ppf"></span>
              <span className="text-muted">Govt PPF:</span>
              <strong className="text-body font-bold tabular-nums">7.10% (EEE)</strong>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-pill bg-card border border-border shadow-xs">
              <span className="w-2 h-2 rounded-full bg-instrument-sip"></span>
              <span className="text-muted">Equity SIP:</span>
              <strong className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">12.0% est</strong>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-pill bg-card border border-border shadow-xs">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              <span className="text-muted">Inflation (CPI):</span>
              <strong className="text-red-600 dark:text-red-400 font-bold tabular-nums">6.00%</strong>
            </div>
          </div>

          <Link
            to="/rates"
            className="text-xs font-semibold text-primary dark:text-indigo-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>Live Audit</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </section>

      {/* ================= 3. GROWTH RACE PREVIEW ================= */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              The Growth Race
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-body tracking-tight">
              Headline vs Real Value: The Gap Most Apps Don&apos;t Show
            </h2>
            <p className="text-xs sm:text-sm text-muted">
              Nominal compound calculators deceive Indian investors by ignoring progressive tax haircuts and the steady depreciation of the rupee.
            </p>
          </div>

          <div className="flex items-center p-1 rounded-control bg-page border border-border self-start sm:self-auto text-xs">
            <button
              type="button"
              onClick={() => setPreviewMode("nominal")}
              className={`px-3 py-1 font-semibold rounded transition-colors ${
                previewMode === "nominal" ? "bg-card text-body shadow-xs" : "text-muted hover:text-body"
              }`}
            >
              Headline (Nominal)
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("real")}
              className={`px-3 py-1 font-semibold rounded transition-colors ${
                previewMode === "real" ? "bg-primary text-white shadow-xs" : "text-muted hover:text-body"
              }`}
            >
              Real (Today&apos;s ₹)
            </button>
          </div>
        </div>

        <div className="rounded-card border border-border bg-card p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Trajectory Canvas (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Illustration: ₹10,000/mo SIP or ₹12L Initial in Safe Assets (10-Year Horizon)</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-instrument-fd"></span> FD</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-instrument-rd"></span> RD</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-instrument-ppf"></span> PPF</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-instrument-sip"></span> SIP</span>
                </div>
              </div>

              {/* Graphic SVG Trajectory */}
              <div className="relative w-full h-64 sm:h-72 bg-page rounded-xl p-4 flex flex-col justify-between select-none">
                <div className="flex justify-between text-[10px] text-muted border-b border-border/50 pb-1">
                  <span>₹25 Lakh</span>
                  <span>{previewMode === "real" ? "Real Purchasing Power" : "Gross Headline Corpus"}</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted border-b border-border/50 pb-1">
                  <span>₹18 Lakh</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted border-b border-border/50 pb-1">
                  <span>₹12 Lakh (Invested Baseline)</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted">
                  <span>₹0</span>
                </div>

                <svg className="absolute inset-0 w-full h-full p-4 overflow-visible" fill="none" viewBox="0 0 600 220">
                  {/* Baseline: Invested */}
                  <line stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.5" x1="20" x2="560" y1="130" y2="130"></line>

                  {previewMode === "real" ? (
                    <>
                      {/* FD Line (dips below baseline due to tax + inflation) */}
                      <path d="M20,130 C150,138 350,150 560,158" stroke="#2563EB" strokeWidth="2.5"></path>
                      {/* RD Line */}
                      <path d="M20,130 C150,140 350,154 560,164" stroke="#0D9488" strokeDasharray="4 2" strokeWidth="2"></path>
                      {/* PPF Line (preserves purchasing power) */}
                      <path d="M20,130 C150,128 350,124 560,120" stroke="#7C3AED" strokeWidth="2.5"></path>
                      {/* Equity SIP Line (accelerates above baseline) */}
                      <path d="M20,130 C150,115 350,75 560,35" stroke="#16A34A" strokeWidth="3.5"></path>

                      <circle cx="560" cy="35" fill="#16A34A" r="5"></circle>
                      <circle cx="560" cy="120" fill="#7C3AED" r="4"></circle>
                      <circle cx="560" cy="158" fill="#2563EB" r="4"></circle>

                      <text fill="#16A34A" fontSize="11" fontWeight="700" x="510" y="24">SIP: ₹14.65L Real</text>
                      <text fill="#7C3AED" fontSize="10" fontWeight="600" x="510" y="112">PPF: ₹13.09L</text>
                      <text fill="#2563EB" fontSize="10" fontWeight="600" x="510" y="176">FD: ₹10.16L</text>
                    </>
                  ) : (
                    <>
                      {/* Nominal Lines */}
                      <path d="M20,130 C150,110 350,85 560,65" stroke="#2563EB" strokeWidth="2.5"></path>
                      <path d="M20,130 C150,112 350,90 560,70" stroke="#0D9488" strokeDasharray="4 2" strokeWidth="2"></path>
                      <path d="M20,130 C150,105 350,70 560,45" stroke="#7C3AED" strokeWidth="2.5"></path>
                      <path d="M20,130 C150,95 350,50 560,18" stroke="#16A34A" strokeWidth="3.5"></path>

                      <text fill="#16A34A" fontSize="11" fontWeight="700" x="500" y="14">SIP: ₹26.2L Gross</text>
                      <text fill="#7C3AED" fontSize="10" fontWeight="600" x="500" y="40">PPF: ₹23.4L</text>
                      <text fill="#2563EB" fontSize="10" fontWeight="600" x="500" y="60">FD: ₹18.2L</text>
                    </>
                  )}
                </svg>
              </div>

              <div className="flex justify-between text-xs text-muted px-2">
                <span>Year 1</span>
                <span>Year 3</span>
                <span>Year 5</span>
                <span>Year 7</span>
                <span>Year 10 (Maturity Horizon)</span>
              </div>
            </div>

            {/* Gap Analysis Waterfall (4 cols) */}
            <div className="lg:col-span-4 space-y-4 lg:pl-6 lg:border-l border-border">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 block">
                  The Real Return Trap
                </span>
                <h3 className="text-base font-bold text-body">
                  Why Fixed Deposit Real Return is Negative
                </h3>
              </div>

              <div className="p-3.5 rounded-control bg-page border border-border space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-muted">Nominal FD Interest:</span>
                  <span className="font-bold text-body tabular-nums">+7.10%</span>
                </div>
                <div className="flex justify-between items-center text-red-600">
                  <span>Tax Drag (30% + 4% Cess):</span>
                  <span className="font-bold tabular-nums">-2.22%</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border">
                  <span className="text-muted font-medium">Post-Tax Nominal Yield:</span>
                  <span className="font-bold text-body tabular-nums">4.88%</span>
                </div>
                <div className="flex justify-between items-center text-red-600">
                  <span>Inflation Benchmark (CPI):</span>
                  <span className="font-bold tabular-nums">-6.00%</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 p-2 rounded bg-card border border-border text-xs font-bold text-red-600">
                  <span>Net Real Purchasing Power:</span>
                  <span className="tabular-nums">-1.06% / yr</span>
                </div>
              </div>

              <p className="text-xs text-muted leading-relaxed">
                In 10 years, parking ₹10 Lakhs in an ordinary fixed deposit at the 30% tax slab reduces your real purchasing capacity by roughly <strong>₹1,84,000</strong> compared to day one.
              </p>

              <Link
                to="/real-returns"
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Test your tax slab in Real Returns Engine</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. WHY NOMINAL NUMBERS LIE ================= */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Financial Literacy Grounded in Reality
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-body tracking-tight">
            Why You Must Look Beneath Headline Numbers
          </h2>
          <p className="text-xs sm:text-sm text-muted">
            Three invisible friction points systematically dissolve wealth across Indian portfolios.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Tax Takes a Bite */}
          <div className="p-6 rounded-card border border-border bg-card shadow-sm space-y-3 relative overflow-hidden group hover:border-primary/50 transition-all">
            <div className="w-10 h-10 rounded-control bg-red-500/10 text-red-600 flex items-center justify-center">
              <Percent className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-body">1. Tax Takes a Silent Bite</h3>
            <p className="text-xs text-muted leading-relaxed">
              Bank FD and RD interest is added to your income and taxed at your marginal slab (up to 31.2%). That headline 7.10% FD collapses immediately to an effective 4.88% net return in hand.
            </p>
            <div className="p-2.5 rounded-control bg-page border border-border flex justify-between items-center text-xs">
              <span className="text-muted">Post-tax yield at 30% slab:</span>
              <strong className="text-red-600 font-bold tabular-nums">4.88% p.a.</strong>
            </div>
          </div>

          {/* Card 2: Inflation Quietly Erodes */}
          <div className="p-6 rounded-card border border-border bg-card shadow-sm space-y-3 relative overflow-hidden group hover:border-primary/50 transition-all">
            <div className="w-10 h-10 rounded-control bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-body">2. Inflation Quietly Erodes</h3>
            <p className="text-xs text-muted leading-relaxed">
              At an average Indian Consumer Price Index (CPI) of 6%, a ₹1 Crore corpus in 2040 will buy only <strong>~₹38 Lakh</strong> worth of goods in today&apos;s purchasing power.
            </p>
            <div className="p-2.5 rounded-control bg-page border border-border flex justify-between items-center text-xs">
              <span className="text-muted">Real worth of ₹1 Cr in 2040:</span>
              <strong className="text-body font-bold tabular-nums">~₹38.4 Lakh</strong>
            </div>
          </div>

          {/* Card 3: Volatility Horizon */}
          <div className="p-6 rounded-card border border-border bg-card shadow-sm space-y-3 relative overflow-hidden group hover:border-primary/50 transition-all">
            <div className="w-10 h-10 rounded-control bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-body">3. Horizon Eliminates Risk</h3>
            <p className="text-xs text-muted leading-relaxed">
              Equity mutual funds carry short-term volatility, but over 7+ years, Section 112A equity compounding (12.5% LTCG above ₹1.25L) historically provides superior inflation defense.
            </p>
            <div className="p-2.5 rounded-control bg-page border border-border flex justify-between items-center text-xs">
              <span className="text-muted">Optimal Equity Horizon:</span>
              <strong className="text-emerald-600 dark:text-emerald-400 font-bold">7+ Years</strong>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 5. CATEGORY CARDS ================= */}
      <section id="calculators-section" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Taxonomy
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-body tracking-tight">
              Explore by Investment Category
            </h2>
          </div>
          <Link
            to="/compare"
            className="text-xs font-bold text-primary dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>Open Master Comparator</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Safe & Fixed */}
          <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-4 hover:border-primary/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-control bg-blue-500/10 text-instrument-fd flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-blue-500/10 text-blue-600">
                  Low Risk
                </span>
              </div>
              <h3 className="text-base font-bold text-body">Safe &amp; Fixed</h3>
              <p className="text-xs text-muted leading-relaxed">
                Bank Fixed Deposits, Recurring Deposits, Govt PPF, and National Savings Certificates.
              </p>
            </div>
            <div className="pt-2 border-t border-border space-y-1.5 text-xs">
              <Link to="/calculators/fd" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Bank FD Calculator</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/calculators/rd" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Bank RD Calculator</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/calculators/ppf" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Govt PPF Calculator</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
            </div>
          </div>

          {/* Card 2: Market-Linked */}
          <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-4 hover:border-primary/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-control bg-green-500/10 text-instrument-sip flex items-center justify-center">
                  <LineChart className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-green-500/10 text-green-600">
                  High Wealth
                </span>
              </div>
              <h3 className="text-base font-bold text-body">Market-Linked</h3>
              <p className="text-xs text-muted leading-relaxed">
                Systematic Investment Plans (SIP), Step-up Corpus Builder, and Lumpsum Mutual Funds.
              </p>
            </div>
            <div className="pt-2 border-t border-border space-y-1.5 text-xs">
              <Link to="/calculators/sip" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Mutual Fund SIP</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/calculators/lumpsum" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Lumpsum Mutual Funds</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/calculators/step-up-sip" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Step-Up SIP (Soon)</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
            </div>
          </div>

          {/* Card 3: Gold & Income */}
          <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-4 hover:border-primary/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-control bg-amber-500/10 text-amber-600 flex items-center justify-center">
                  <Coins className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-amber-500/10 text-amber-600">
                  Hedge
                </span>
              </div>
              <h3 className="text-base font-bold text-body">Gold &amp; Income</h3>
              <p className="text-xs text-muted leading-relaxed">
                Sovereign Gold Bonds (SGB), Corporate Debentures, and Systematic Withdrawal Plans (SWP).
              </p>
            </div>
            <div className="pt-2 border-t border-border space-y-1.5 text-xs">
              <Link to="/calculators/sgb" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Sovereign Gold Bonds</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/calculators/bonds" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Corp &amp; Govt Bonds</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/calculators/swp" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>SWP Cashflow (Soon)</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
            </div>
          </div>

          {/* Card 4: Reality Check */}
          <div className="p-5 rounded-card border border-border bg-page shadow-sm space-y-4 hover:border-primary/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-control bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600">
                  Essential
                </span>
              </div>
              <h3 className="text-base font-bold text-body">Reality Check</h3>
              <p className="text-xs text-muted leading-relaxed">
                Post-tax calculation engines, inflation deflation matrices, and multi-asset comparisons.
              </p>
            </div>
            <div className="pt-2 border-t border-border space-y-1.5 text-xs">
              <Link to="/compare" className="flex items-center justify-between py-1 font-bold text-primary dark:text-indigo-400 hover:underline">
                <span>Master Comparator</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/real-returns" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Real Returns Engine</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
              <Link to="/inflation" className="flex items-center justify-between py-1 text-body hover:text-primary transition-colors">
                <span>Inflation Deflator</span>
                <ChevronRight className="w-3.5 h-3.5 text-muted" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. POPULAR CALCULATORS QUICK GRID ================= */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
          Popular Financial Calculators
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link
            to="/calculators/fd"
            className="p-3.5 rounded-card border border-border bg-card hover:border-instrument-fd/60 hover:shadow-xs transition-all text-center space-y-1 block"
          >
            <span className="text-xs font-bold text-body block">Bank FD</span>
            <span className="text-[10px] text-muted block">7.10% avg</span>
          </Link>
          <Link
            to="/calculators/sip"
            className="p-3.5 rounded-card border border-border bg-card hover:border-instrument-sip/60 hover:shadow-xs transition-all text-center space-y-1 block"
          >
            <span className="text-xs font-bold text-body block">Equity SIP</span>
            <span className="text-[10px] text-emerald-600 block">12.0% est</span>
          </Link>
          <Link
            to="/calculators/rd"
            className="p-3.5 rounded-card border border-border bg-card hover:border-instrument-rd/60 hover:shadow-xs transition-all text-center space-y-1 block"
          >
            <span className="text-xs font-bold text-body block">Bank RD</span>
            <span className="text-[10px] text-muted block">6.80% avg</span>
          </Link>
          <Link
            to="/calculators/ppf"
            className="p-3.5 rounded-card border border-border bg-card hover:border-instrument-ppf/60 hover:shadow-xs transition-all text-center space-y-1 block"
          >
            <span className="text-xs font-bold text-body block">Govt PPF</span>
            <span className="text-[10px] text-purple-600 block">7.10% EEE</span>
          </Link>
          <Link
            to="/real-returns"
            className="p-3.5 rounded-card border border-border bg-card hover:border-primary/60 hover:shadow-xs transition-all text-center space-y-1 block"
          >
            <span className="text-xs font-bold text-body block">Real Returns</span>
            <span className="text-[10px] text-muted block">Post-Tax Math</span>
          </Link>
          <Link
            to="/inflation"
            className="p-3.5 rounded-card border border-border bg-card hover:border-amber-500/60 hover:shadow-xs transition-all text-center space-y-1 block"
          >
            <span className="text-xs font-bold text-body block">Inflation CPI</span>
            <span className="text-[10px] text-red-500 block">6.00% benchmark</span>
          </Link>
        </div>
      </section>

      {/* ================= 7. AI ADVISOR TEASER BANNER ================= */}
      <section className="p-8 sm:p-10 rounded-card bg-primary text-white shadow-xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-pill bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider">
                Coming Soon
              </span>
              <span className="text-xs text-white/80 font-medium">Cognitive Wealth Assistant</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI Portfolio Reality Advisor
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
              Ask natural conversational queries in plain English or Hindi: <em>&ldquo;Will my ₹25,000 monthly SIP beat education inflation for my daughter&apos;s foreign degree in 2038 after capital gains tax?&rdquo;</em>
            </p>
          </div>

          <div className="lg:col-span-4">
            {waitlistSubmitted ? (
              <div className="p-4 rounded-control bg-white/10 border border-white/20 text-center space-y-1 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto" />
                <span className="font-bold text-white block">You&apos;re on the priority waitlist!</span>
                <span className="text-white/70">We will notify you when early access cohorts open.</span>
              </div>
            ) : (
              <form onSubmit={handleWaitlistSubmit} className="space-y-2">
                <input
                  type="email"
                  required
                  placeholder="investor@example.in"
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-control bg-white text-slate-900 placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-control bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-colors shadow-sm"
                >
                  Join Early Access Waitlist
                </button>
                <span className="text-[10px] text-white/60 block text-center">
                  Inviting 500 serious investors each cohort
                </span>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ================= 8. BOTTOM CTA ================= */}
      <section className="text-center max-w-2xl mx-auto space-y-4 pt-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
          Ready to uncover your true financial return?
        </h2>
        <p className="text-xs sm:text-sm text-muted">
          No sign-ups. No phone numbers. No speculative noise. Just transparent compound mathematics designed for Indian households.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-control text-sm font-bold text-white bg-primary hover:bg-primary-hover shadow-md transition-all"
          >
            <span>Open Master Comparator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/learn"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-control text-sm font-semibold text-body bg-card border border-border hover:bg-page transition-colors"
          >
            <span>Read Tax Handbook</span>
          </Link>
        </div>
      </section>
    </div>
  );
};
