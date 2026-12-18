import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Building2,
  LineChart,
  Scale,
  Percent,
  Flame,
  CheckCircle2,
  ArrowUpRight,
  Calculator,
  ChevronRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { compare, getDefaultRates, formatCompactINR } from "@growwise/engine";
import {
  AmountField,
  Badge,
  Card,
  CardHeader,
  CtaBanner,
  SegmentedField,
  StatCard,
} from "../components/ui";
import type { SegmentedOption } from "../components/ui";

type PreviewMode = "real" | "nominal";

const PREVIEW_MODES: readonly SegmentedOption<PreviewMode>[] = [
  { value: "nominal", label: "Headline (Nominal)" },
  { value: "real", label: "Real (Today's ₹)" },
];

const HORIZON_PRESETS = [5, 10, 15] as const;

const TRUST_POINTS = [
  "Tax-Aware (FY 2026-27)",
  "Geometric CPI Adjusted",
  "100% Client-Side Privacy",
] as const;

interface Benchmark {
  label: string;
  value: string;
  dotClassName: string;
  valueClassName?: string;
}

const BENCHMARKS: readonly Benchmark[] = [
  { label: "Bank FD:", value: "7.10% avg", dotClassName: "bg-instrument-fd" },
  { label: "Bank RD:", value: "6.80% avg", dotClassName: "bg-instrument-rd" },
  { label: "Govt PPF:", value: "7.10% (EEE)", dotClassName: "bg-instrument-ppf" },
  {
    label: "Equity SIP:",
    value: "12.0% est",
    dotClassName: "bg-instrument-sip",
    valueClassName: "text-emerald-600 dark:text-emerald-400",
  },
  {
    label: "Inflation (CPI):",
    value: "6.00%",
    dotClassName: "bg-red-500",
    valueClassName: "text-red-600 dark:text-red-400",
  },
] as const;

interface FrictionPoint {
  icon: LucideIcon;
  iconWrapperClassName: string;
  title: string;
  body: React.ReactNode;
  metricLabel: string;
  metricValue: string;
  metricValueClassName: string;
}

const FRICTION_POINTS: readonly FrictionPoint[] = [
  {
    icon: Percent,
    iconWrapperClassName: "bg-red-500/10 text-red-600",
    title: "1. Tax Takes a Silent Bite",
    body: "Bank FD and RD interest is added to your income and taxed at your marginal slab (up to 31.2%). That headline 7.10% FD collapses immediately to an effective 4.88% net return in hand.",
    metricLabel: "Post-tax yield at 30% slab:",
    metricValue: "4.88% p.a.",
    metricValueClassName: "text-red-600",
  },
  {
    icon: Flame,
    iconWrapperClassName: "bg-amber-500/10 text-amber-600",
    title: "2. Inflation Quietly Erodes",
    body: (
      <>
        At an average Indian Consumer Price Index (CPI) of 6%, a ₹1 Crore corpus in 2040 will buy
        only <strong>~₹38 Lakh</strong> worth of goods in today&apos;s purchasing power.
      </>
    ),
    metricLabel: "Real worth of ₹1 Cr in 2040:",
    metricValue: "~₹38.4 Lakh",
    metricValueClassName: "text-body",
  },
  {
    icon: ShieldCheck,
    iconWrapperClassName: "bg-emerald-500/10 text-emerald-600",
    title: "3. Horizon Eliminates Risk",
    body: "Equity mutual funds carry short-term volatility, but over 7+ years, Section 112A equity compounding (12.5% LTCG above ₹1.25L) historically provides superior inflation defense.",
    metricLabel: "Optimal Equity Horizon:",
    metricValue: "7+ Years",
    metricValueClassName: "text-emerald-600 dark:text-emerald-400",
  },
];

interface CategoryCard {
  icon: LucideIcon;
  iconWrapperClassName: string;
  badgeLabel: string;
  badgeClassName: string;
  title: string;
  description: string;
  muted?: boolean;
  links: readonly { to: string; label: string; emphasis?: boolean }[];
}

const CATEGORIES: readonly CategoryCard[] = [
  {
    icon: Building2,
    iconWrapperClassName: "bg-blue-500/10 text-instrument-fd",
    badgeLabel: "Low Risk",
    badgeClassName: "border-blue-500/20 bg-blue-500/10 text-blue-600",
    title: "Safe & Fixed",
    description:
      "Bank Fixed Deposits, Recurring Deposits, Govt PPF, and National Savings Certificates.",
    links: [
      { to: "/calculators/fd", label: "Bank FD Calculator" },
      { to: "/calculators/rd", label: "Bank RD Calculator" },
      { to: "/calculators/ppf", label: "Govt PPF Calculator" },
    ],
  },
  {
    icon: LineChart,
    iconWrapperClassName: "bg-green-500/10 text-instrument-sip",
    badgeLabel: "High Wealth",
    badgeClassName: "border-green-500/20 bg-green-500/10 text-green-600",
    title: "Market-Linked",
    description:
      "Systematic Investment Plans (SIP) and Lumpsum Mutual Funds, taxed under Section 112A.",
    links: [
      { to: "/calculators/sip", label: "Mutual Fund SIP" },
      { to: "/calculators/lumpsum", label: "Lumpsum Mutual Funds" },
    ],
  },
  {
    icon: Scale,
    iconWrapperClassName: "bg-emerald-500/10 text-emerald-600",
    badgeLabel: "Essential",
    badgeClassName: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    title: "Reality Check",
    description:
      "Post-tax calculation engines, inflation deflation matrices, and multi-asset comparisons.",
    muted: true,
    links: [
      { to: "/compare", label: "Master Comparator", emphasis: true },
      { to: "/real-returns", label: "Real Returns Engine" },
      { to: "/inflation", label: "Inflation Deflator" },
    ],
  },
];

const POPULAR_CALCULATORS = [
  {
    to: "/calculators/fd",
    label: "Bank FD",
    note: "7.10% avg",
    noteClassName: "text-muted",
    hoverClassName: "hover:border-instrument-fd/60",
  },
  {
    to: "/calculators/sip",
    label: "Equity SIP",
    note: "12.0% est",
    noteClassName: "text-emerald-600",
    hoverClassName: "hover:border-instrument-sip/60",
  },
  {
    to: "/calculators/rd",
    label: "Bank RD",
    note: "6.80% avg",
    noteClassName: "text-muted",
    hoverClassName: "hover:border-instrument-rd/60",
  },
  {
    to: "/calculators/ppf",
    label: "Govt PPF",
    note: "7.10% EEE",
    noteClassName: "text-purple-600",
    hoverClassName: "hover:border-instrument-ppf/60",
  },
  {
    to: "/real-returns",
    label: "Real Returns",
    note: "Post-Tax Math",
    noteClassName: "text-muted",
    hoverClassName: "hover:border-primary/60",
  },
  {
    to: "/inflation",
    label: "Inflation CPI",
    note: "6.00% benchmark",
    noteClassName: "text-red-500",
    hoverClassName: "hover:border-amber-500/60",
  },
] as const;

/** Engine real returns are fractions; render them as a signed percentage. */
const formatRealReturn = (value: number | undefined): string =>
  typeof value === "number" && Number.isFinite(value)
    ? `${value >= 0 ? "+" : ""}${(value * 100).toFixed(1)}%`
    : "—";

export const Home: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);

  // 1. Interactive Hero Mini-Calculator State
  const [heroMonthly, setHeroMonthly] = useState<number>(10000);
  const [heroYears, setHeroYears] = useState<number>(10);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("real");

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

  // Real returns move with the horizon, so they are read from the live result
  // rather than printed as fixed text.
  const fdRealReturn = heroResult.results.fd?.summary.realReturn;
  const sipRealReturn = heroResult.results.sip?.summary.realReturn;
  const fdLosesPurchasingPower = fdRealReturn !== undefined && fdRealReturn < 0;
  const fdHint = `${formatRealReturn(fdRealReturn)} real/yr${
    fdLosesPurchasingPower ? " • loses purchasing power" : ""
  }`;
  const sipHint = `${formatRealReturn(sipRealReturn)} real/yr • +${formatCompactINR(gap)} real gap`;

  return (
    <div className="space-y-16 pb-20 sm:space-y-24">
      {/* ================= 1. HERO SECTION ================= */}
      <section className="pt-4 sm:pt-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Column */}
          <div className="space-y-6 text-left lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-pill border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span>
              <span>Mathematical Honesty in Indian Personal Finance</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-body sm:text-5xl">
              Stop comparing nominal numbers.{" "}
              <span className="block text-emerald-600 dark:text-emerald-400 sm:inline">
                See what you ACTUALLY keep.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              The only Indian investment comparison engine that factors in RBI quarterly
              compounding, Finance Act 2024 tax slabs (12.5% LTCG &amp; 194A TDS), and real
              geometric CPI inflation.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/compare"
                className="inline-flex items-center gap-2 rounded-control bg-primary px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-primary-hover active:scale-[0.99]"
              >
                <span>Launch Master Comparator</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#calculators-section"
                className="inline-flex items-center gap-2 rounded-control border border-border bg-card px-5 py-3 text-sm font-semibold text-body transition-colors hover:bg-page"
              >
                <Calculator className="h-4 w-4 text-muted" />
                <span>Explore Calculators</span>
              </a>
            </div>

            {/* Trust Points */}
            <div className="grid grid-cols-1 gap-4 border-t border-border/80 pt-6 sm:grid-cols-3">
              {TRUST_POINTS.map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2 rounded-control border border-border/60 bg-page p-2.5 text-xs font-medium text-body"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hero Column: Interactive Mini-Calculator Card */}
          <div className="lg:col-span-5">
            <Card className="relative space-y-6 overflow-hidden shadow-xl">
              <CardHeader
                title="Quick Reality Check"
                icon={TrendingUp}
                iconClassName="text-emerald-600 dark:text-emerald-400"
                badge={<Badge>30% Slab • 6% CPI</Badge>}
              />

              <AmountField
                label="Monthly Investment"
                value={heroMonthly}
                onChange={setHeroMonthly}
                min={2500}
                max={100000}
                step={2500}
                hint="Contributed every month for the full horizon"
              />

              {/* Horizon presets, not a slider: left as quick-pick buttons */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-body">Investment Horizon</span>
                  <span className="text-sm font-bold tabular-nums text-primary dark:text-indigo-400">
                    {heroYears} Years
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Investment horizon"
                  className="grid grid-cols-3 gap-3"
                >
                  {HORIZON_PRESETS.map((y) => (
                    <button
                      key={y}
                      type="button"
                      aria-pressed={heroYears === y}
                      onClick={() => setHeroYears(y)}
                      className={`rounded-control py-1.5 text-xs font-semibold transition-colors ${
                        heroYears === y
                          ? "bg-primary text-white shadow-xs"
                          : "border border-border bg-page text-muted hover:text-body"
                      }`}
                    >
                      {y} Years
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Comparison Output Strip */}
              <div className="space-y-4 rounded-control border border-border bg-page p-4">
                <div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                  <span>Purchasing Power Delivered</span>
                  <span className="tabular-nums">
                    Total Invested: {formatCompactINR(totalInvested)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <StatCard
                    label={`Bank FD (${defaults.rates.fd.toFixed(1)}%)`}
                    value={formatCompactINR(fdReal)}
                    hint={fdHint}
                    hintClassName={
                      fdLosesPurchasingPower ? "text-red-600 dark:text-red-400" : "text-muted"
                    }
                  />
                  <StatCard
                    emphasis
                    label={`Equity SIP (${defaults.rates.sip.toFixed(1)}%)`}
                    value={formatCompactINR(sipReal)}
                    valueClassName="text-emerald-600 dark:text-emerald-400"
                    hint={sipHint}
                    hintClassName="text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                {/* Mini Divergence SVG Sparkline */}
                <div className="pt-1">
                  <svg className="h-10 w-full overflow-visible" fill="none" viewBox="0 0 300 40">
                    <path
                      d="M0,32 Q150,26 300,20"
                      stroke="#94A3B8"
                      strokeDasharray="3 3"
                      strokeWidth="1.5"
                    ></path>
                    <path d="M0,32 Q150,30 300,28" stroke="#2563EB" strokeWidth="2"></path>
                    <path d="M0,32 Q150,18 300,6" stroke="#16A34A" strokeWidth="2.5"></path>
                    <circle cx="300" cy="28" fill="#2563EB" r="3"></circle>
                    <circle cx="300" cy="6" fill="#16A34A" r="3.5"></circle>
                  </svg>
                  <div className="flex justify-between pt-0.5 text-[10px] text-muted">
                    <span>Year 0</span>
                    <span>Year {Math.round(heroYears / 2)}</span>
                    <span>Year {heroYears}</span>
                  </div>
                </div>
              </div>

              {/* Compare Button */}
              <Link
                to={`/compare?lumpsum=0&monthly=${heroMonthly}&years=${heroYears}&taxSlab=0.3&inflation=6`}
                className="flex w-full items-center justify-center gap-1.5 rounded-control bg-primary py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <span>Deep Dive on Master Comparator</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* ================= 2. LIVE RATES TICKER STRIP ================= */}
      <section>
        <Card muted className="shadow-xs">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-body">
                Verified Primary Benchmarks:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {BENCHMARKS.map((benchmark) => (
                <div
                  key={benchmark.label}
                  className="flex items-center gap-1.5 rounded-pill border border-border bg-card px-3 py-1 shadow-xs"
                >
                  <span className={`h-2 w-2 rounded-full ${benchmark.dotClassName}`}></span>
                  <span className="text-muted">{benchmark.label}</span>
                  <strong
                    className={`font-bold tabular-nums ${benchmark.valueClassName ?? "text-body"}`}
                  >
                    {benchmark.value}
                  </strong>
                </div>
              ))}
            </div>

            <Link
              to="/rates"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline dark:text-indigo-400"
            >
              <span>Live Audit</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </Card>
      </section>

      {/* ================= 3. GROWTH RACE PREVIEW ================= */}
      <section className="space-y-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              The Growth Race
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-body sm:text-3xl">
              Headline vs Real Value: The Gap Most Apps Don&apos;t Show
            </h2>
            <p className="text-xs text-muted sm:text-sm">
              Nominal compound calculators deceive Indian investors by ignoring progressive tax
              haircuts and the steady depreciation of the rupee.
            </p>
          </div>

          <div className="w-full self-start sm:w-72 sm:self-auto">
            <SegmentedField
              label="Value basis"
              value={previewMode}
              options={PREVIEW_MODES}
              onChange={setPreviewMode}
            />
          </div>
        </div>

        <Card>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Trajectory Canvas (8 cols) */}
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>
                  Illustration: ₹10,000/mo SIP or ₹12L Initial in Safe Assets (10-Year Horizon)
                </span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="h-0.5 w-2.5 bg-instrument-fd"></span> FD
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-0.5 w-2.5 bg-instrument-rd"></span> RD
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-0.5 w-2.5 bg-instrument-ppf"></span> PPF
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-0.5 w-2.5 bg-instrument-sip"></span> SIP
                  </span>
                </div>
              </div>

              {/* Graphic SVG Trajectory */}
              <div className="relative flex h-64 w-full select-none flex-col justify-between rounded-xl bg-page p-4 sm:h-72">
                <div className="flex justify-between border-b border-border/50 pb-1 text-[10px] text-muted">
                  <span>₹25 Lakh</span>
                  <span>
                    {previewMode === "real" ? "Real Purchasing Power" : "Gross Headline Corpus"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-1 text-[10px] text-muted">
                  <span>₹18 Lakh</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-1 text-[10px] text-muted">
                  <span>₹12 Lakh (Invested Baseline)</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted">
                  <span>₹0</span>
                </div>

                <svg
                  className="absolute inset-0 h-full w-full overflow-visible p-4"
                  fill="none"
                  viewBox="0 0 600 220"
                >
                  {/* Baseline: Invested */}
                  <line
                    stroke="#94A3B8"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                    x1="20"
                    x2="560"
                    y1="130"
                    y2="130"
                  ></line>

                  {previewMode === "real" ? (
                    <>
                      {/* FD Line (dips below baseline due to tax + inflation) */}
                      <path
                        d="M20,130 C150,138 350,150 560,158"
                        stroke="#2563EB"
                        strokeWidth="2.5"
                      ></path>
                      {/* RD Line */}
                      <path
                        d="M20,130 C150,140 350,154 560,164"
                        stroke="#0D9488"
                        strokeDasharray="4 2"
                        strokeWidth="2"
                      ></path>
                      {/* PPF Line (preserves purchasing power) */}
                      <path
                        d="M20,130 C150,128 350,124 560,120"
                        stroke="#7C3AED"
                        strokeWidth="2.5"
                      ></path>
                      {/* Equity SIP Line (accelerates above baseline) */}
                      <path
                        d="M20,130 C150,115 350,75 560,35"
                        stroke="#16A34A"
                        strokeWidth="3.5"
                      ></path>

                      <circle cx="560" cy="35" fill="#16A34A" r="5"></circle>
                      <circle cx="560" cy="120" fill="#7C3AED" r="4"></circle>
                      <circle cx="560" cy="158" fill="#2563EB" r="4"></circle>

                      <text fill="#16A34A" fontSize="11" fontWeight="700" x="510" y="24">
                        SIP: ₹14.65L Real
                      </text>
                      <text fill="#7C3AED" fontSize="10" fontWeight="600" x="510" y="112">
                        PPF: ₹13.09L
                      </text>
                      <text fill="#2563EB" fontSize="10" fontWeight="600" x="510" y="176">
                        FD: ₹10.16L
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Nominal Lines */}
                      <path
                        d="M20,130 C150,110 350,85 560,65"
                        stroke="#2563EB"
                        strokeWidth="2.5"
                      ></path>
                      <path
                        d="M20,130 C150,112 350,90 560,70"
                        stroke="#0D9488"
                        strokeDasharray="4 2"
                        strokeWidth="2"
                      ></path>
                      <path
                        d="M20,130 C150,105 350,70 560,45"
                        stroke="#7C3AED"
                        strokeWidth="2.5"
                      ></path>
                      <path
                        d="M20,130 C150,95 350,50 560,18"
                        stroke="#16A34A"
                        strokeWidth="3.5"
                      ></path>

                      <text fill="#16A34A" fontSize="11" fontWeight="700" x="500" y="14">
                        SIP: ₹26.2L Gross
                      </text>
                      <text fill="#7C3AED" fontSize="10" fontWeight="600" x="500" y="40">
                        PPF: ₹23.4L
                      </text>
                      <text fill="#2563EB" fontSize="10" fontWeight="600" x="500" y="60">
                        FD: ₹18.2L
                      </text>
                    </>
                  )}
                </svg>
              </div>

              <div className="flex justify-between px-2 text-xs text-muted">
                <span>Year 1</span>
                <span>Year 3</span>
                <span>Year 5</span>
                <span>Year 7</span>
                <span>Year 10 (Maturity Horizon)</span>
              </div>
            </div>

            {/* Gap Analysis Waterfall (4 cols) */}
            <div className="space-y-5 border-border lg:col-span-4 lg:border-l lg:pl-8">
              <div className="space-y-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-red-600">
                  The Real Return Trap
                </span>
                <h3 className="text-base font-bold text-body">
                  Why Fixed Deposit Real Return is Negative
                </h3>
              </div>

              <div className="space-y-2 rounded-control border border-border bg-page p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Nominal FD Interest:</span>
                  <span className="font-bold tabular-nums text-body">+7.10%</span>
                </div>
                <div className="flex items-center justify-between text-red-600">
                  <span>Tax Drag (30% + 4% Cess):</span>
                  <span className="font-bold tabular-nums">-2.22%</span>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-medium text-muted">Post-Tax Nominal Yield:</span>
                  <span className="font-bold tabular-nums text-body">4.88%</span>
                </div>
                <div className="flex items-center justify-between text-red-600">
                  <span>Inflation Benchmark (CPI):</span>
                  <span className="font-bold tabular-nums">-6.00%</span>
                </div>
                <div className="flex items-center justify-between rounded border border-border bg-card p-2 pt-1.5 text-xs font-bold text-red-600">
                  <span>Net Real Purchasing Power:</span>
                  <span className="tabular-nums">-1.06% / yr</span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted">
                In 10 years, parking ₹10 Lakhs in an ordinary fixed deposit at the 30% tax slab
                reduces your real purchasing capacity by roughly <strong>₹1,84,000</strong> compared
                to day one.
              </p>

              <Link
                to="/real-returns"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                <span>Test your tax slab in Real Returns Engine</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Card>
      </section>

      {/* ================= 4. WHY NOMINAL NUMBERS LIE ================= */}
      <section className="space-y-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Financial Literacy Grounded in Reality
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-body sm:text-3xl">
            Why You Must Look Beneath Headline Numbers
          </h2>
          <p className="text-xs text-muted sm:text-sm">
            Three invisible friction points systematically dissolve wealth across Indian portfolios.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FRICTION_POINTS.map(
            ({
              icon: Icon,
              iconWrapperClassName,
              title,
              body,
              metricLabel,
              metricValue,
              metricValueClassName,
            }) => (
              <Card
                key={title}
                className="relative space-y-4 overflow-hidden transition-all hover:border-primary/50"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-control ${iconWrapperClassName}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-body">{title}</h3>
                <p className="text-xs leading-relaxed text-muted">{body}</p>
                <div className="flex items-center justify-between rounded-control border border-border bg-page p-2.5 text-xs">
                  <span className="text-muted">{metricLabel}</span>
                  <strong className={`font-bold tabular-nums ${metricValueClassName}`}>
                    {metricValue}
                  </strong>
                </div>
              </Card>
            )
          )}
        </div>
      </section>

      {/* ================= 5. CATEGORY CARDS ================= */}
      <section id="calculators-section" className="space-y-8">
        <div className="flex items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Taxonomy
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-body sm:text-3xl">
              Explore by Investment Category
            </h2>
          </div>
          <Link
            to="/compare"
            className="flex items-center gap-1 text-xs font-bold text-primary hover:underline dark:text-indigo-400"
          >
            <span>Open Master Comparator</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map(
            ({
              icon: Icon,
              iconWrapperClassName,
              badgeLabel,
              badgeClassName,
              title,
              description,
              muted,
              links,
            }) => (
              <Card
                key={title}
                muted={muted}
                className="flex flex-col justify-between gap-6 transition-all hover:border-primary/50"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-control ${iconWrapperClassName}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge className={badgeClassName}>{badgeLabel}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-body">{title}</h3>
                  <p className="text-xs leading-relaxed text-muted">{description}</p>
                </div>

                <div className="space-y-1.5 border-t border-border pt-3 text-xs">
                  {links.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={
                        link.emphasis
                          ? "flex items-center justify-between py-1 font-bold text-primary hover:underline dark:text-indigo-400"
                          : "flex items-center justify-between py-1 text-body transition-colors hover:text-primary"
                      }
                    >
                      <span>{link.label}</span>
                      <ChevronRight
                        className={`h-3.5 w-3.5 ${link.emphasis ? "" : "text-muted"}`}
                      />
                    </Link>
                  ))}
                </div>
              </Card>
            )
          )}
        </div>
      </section>

      {/* ================= 6. POPULAR CALCULATORS QUICK GRID ================= */}
      <section className="space-y-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
          Popular Financial Calculators
        </h3>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {POPULAR_CALCULATORS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`block space-y-1 rounded-card border border-border bg-card p-4 text-center transition-all hover:shadow-xs ${item.hoverClassName}`}
            >
              <span className="block text-xs font-bold text-body">{item.label}</span>
              <span className={`block text-[10px] ${item.noteClassName}`}>{item.note}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ================= 7. BOTTOM CTA ================= */}
      <section className="space-y-6">
        <CtaBanner
          title="Ready to uncover your true financial return?"
          description="No sign-ups. No phone numbers. No speculative noise. Just transparent compound mathematics designed for Indian households."
          to="/compare"
          actionLabel="Open Master Comparator"
        />
        <div className="flex justify-center">
          <Link
            to="/learn"
            className="inline-flex items-center gap-2 rounded-control border border-border bg-card px-5 py-3 text-sm font-semibold text-body transition-colors hover:bg-page"
          >
            <span>Read Tax Handbook</span>
          </Link>
        </div>
      </section>
    </div>
  );
};
