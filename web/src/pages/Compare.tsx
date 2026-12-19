import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { loadUserPreferences } from "../lib/preferences";
import { AssumptionsStrip } from "../components/ui";
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Scale,
  Sliders,
  TrendingUp,
  TrendingDown,
  Info,
  AlertTriangle,
  Lightbulb,
  Share2,
  Bookmark,
  Printer,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronUp,
  Award,
} from "lucide-react";
import {
  compare,
  getDefaultRates,
  getInstrumentRule,
  formatINR,
  formatCompactINR,
  formatIndianGrouping,
  parseINR,
} from "@growwise/engine";
import type { CompareResult, CalculationResult } from "@growwise/engine";

type ViewMode = "real" | "taxed" | "nominal";

const VALID_INSTRUMENTS = ["fd", "rd", "sip", "ppf"] as const;
const DEFAULT_INSTRUMENTS = ["fd", "rd", "sip", "ppf"];
const VALID_VIEW_MODES: ViewMode[] = ["real", "taxed", "nominal"];

/**
 * Reads a numeric query parameter, falling back to a default when the value is
 * missing, non-numeric or out of range. Query strings are user-supplied, so an
 * unchecked Number() put NaN into the engine and "NaN" into the headings.
 */
function readNumberParam(
  params: URLSearchParams,
  name: string,
  fallback: number,
  min: number,
  max: number
): number {
  const raw = params.get(name);
  if (raw === null || raw.trim() === "") return fallback;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;

  return Math.min(max, Math.max(min, parsed));
}

export const Compare: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  // 1. Initialize State from URL query params or defaults
  const [lumpsum, setLumpsum] = useState<number>(() =>
    readNumberParam(searchParams, "lumpsum", 0, 0, 1e11)
  );

  const [monthly, setMonthly] = useState<number>(() =>
    readNumberParam(searchParams, "monthly", 10000, 0, 1e10)
  );

  // Capped at 50 years: a larger horizon froze the tab building chart points.
  const [years, setYears] = useState<number>(() =>
    readNumberParam(searchParams, "years", 10, 1, 50)
  );

  const [stepUp, setStepUp] = useState<number>(() =>
    readNumberParam(searchParams, "stepUp", 10, 0, 100)
  );

  const [taxSlab, setTaxSlab] = useState<number>(() =>
    readNumberParam(searchParams, "taxSlab", savedPrefs.taxSlab, 0, 1)
  );

  const [inflation, setInflation] = useState<number>(() =>
    readNumberParam(searchParams, "inflation", savedPrefs.inflation, -50, 100)
  );

  const [isSenior, setIsSenior] = useState<boolean>(() => {
    const param = searchParams.get("senior");
    return param !== null ? param === "true" : savedPrefs.isSenior;
  });

  const [selectedInstruments, setSelectedInstruments] = useState<string[]>(() => {
    const val = searchParams.get("instruments");
    if (!val) return DEFAULT_INSTRUMENTS;

    // An unrecognised id produced an empty comparison and a blank verdict.
    const requested = val.split(",").filter((id) => VALID_INSTRUMENTS.includes(id as never));
    return requested.length > 0 ? requested : DEFAULT_INSTRUMENTS;
  });

  const [customRates, setCustomRates] = useState<Record<string, number>>(() => ({
    fd: readNumberParam(searchParams, "rate_fd", defaults.rates.fd, 0, 100),
    rd: readNumberParam(searchParams, "rate_rd", defaults.rates.rd, 0, 100),
    sip: readNumberParam(searchParams, "rate_sip", defaults.rates.sip, 0, 100),
    ppf: readNumberParam(searchParams, "rate_ppf", defaults.rates.ppf, 0, 100),
  }));

  const [expenseRatioPct, setExpenseRatioPct] = useState<number>(() =>
    readNumberParam(searchParams, "expenseRatio", defaults.expenseRatioDefaults.direct, 0, 5)
  );

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const val = searchParams.get("view") as ViewMode | null;
    return val !== null && VALID_VIEW_MODES.includes(val) ? val : "real";
  });

  const [tableExpanded, setTableExpanded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state to URL params whenever key inputs change
  useEffect(() => {
    const params = new URLSearchParams();
    if (lumpsum > 0) params.set("lumpsum", lumpsum.toString());
    params.set("monthly", monthly.toString());
    params.set("years", years.toString());
    if (stepUp > 0) params.set("stepUp", stepUp.toString());
    params.set("taxSlab", taxSlab.toString());
    params.set("inflation", inflation.toString());
    if (isSenior) params.set("senior", "true");
    params.set("instruments", selectedInstruments.join(","));
    if (customRates.fd !== defaults.rates.fd) params.set("rate_fd", customRates.fd.toString());
    if (customRates.rd !== defaults.rates.rd) params.set("rate_rd", customRates.rd.toString());
    if (customRates.sip !== defaults.rates.sip) params.set("rate_sip", customRates.sip.toString());
    if (customRates.ppf !== defaults.rates.ppf) params.set("rate_ppf", customRates.ppf.toString());
    if (expenseRatioPct !== defaults.expenseRatioDefaults.direct) {
      params.set("expenseRatio", expenseRatioPct.toString());
    }
    if (viewMode !== "real") params.set("view", viewMode);

    setSearchParams(params, { replace: true });
  }, [
    lumpsum,
    monthly,
    years,
    stepUp,
    taxSlab,
    inflation,
    isSenior,
    selectedInstruments,
    customRates,
    expenseRatioPct,
    viewMode,
    defaults,
    setSearchParams,
  ]);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Validation: ensure at least one contribution > 0
  const effectiveMonthly = monthly;
  const effectiveLumpsum = lumpsum;
  const isInputValid = effectiveLumpsum > 0 || effectiveMonthly > 0;

  // 2. Run Engine Calculation
  const calculationResult: CompareResult = useMemo(() => {
    return compare({
      initialLumpsum: effectiveLumpsum,
      monthlyDeposit: effectiveMonthly,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, years) * 12,
      stepUpPercentage: stepUp,
      annualInflationRate: inflation,
      investorTaxSlabRate: taxSlab,
      isSeniorCitizen: isSenior,
      selectedInstruments,
      customRates,
      expenseRatioPct,
    });
  }, [
    effectiveLumpsum,
    effectiveMonthly,
    years,
    stepUp,
    inflation,
    taxSlab,
    isSenior,
    selectedInstruments,
    customRates,
    expenseRatioPct,
  ]);

  // 3. Prepare Chart Data (Year 0..N)
  const chartData = useMemo(() => {
    const data = [];
    const results = calculationResult.results;
    const sipSeries = results.sip?.series || [];
    const fdSeries = results.fd?.series || [];
    const rdSeries = results.rd?.series || [];
    const ppfSeries = results.ppf?.series || [];
    const sipBands = results.sip?.scenarioBands;

    for (let y = 0; y <= years; y++) {
      const monthIdx = y * 12;

      const fdPt = fdSeries[monthIdx];
      const rdPt = rdSeries[monthIdx];
      const sipPt = sipSeries[monthIdx];
      const ppfPt = ppfSeries[monthIdx];

      const getValue = (pt: typeof fdPt | undefined) => {
        if (!pt) return 0;
        if (viewMode === "nominal") return pt.headlineValue;
        if (viewMode === "taxed") return pt.postTaxValue;
        return pt.realValue;
      };

      // Base invested is identical across instruments (except PPF if capped)
      const invested = sipPt?.invested ?? fdPt?.invested ?? rdPt?.invested ?? ppfPt?.invested ?? 0;

      // Scenario range for SIP (conservative to optimistic)
      const consPt = sipBands?.conservative[monthIdx];
      const optPt = sipBands?.optimistic[monthIdx];
      const consVal = consPt
        ? viewMode === "nominal"
          ? consPt.headlineValue
          : viewMode === "taxed"
            ? consPt.postTaxValue
            : consPt.realValue
        : 0;
      const optVal = optPt
        ? viewMode === "nominal"
          ? optPt.headlineValue
          : viewMode === "taxed"
            ? optPt.postTaxValue
            : optPt.realValue
        : 0;

      data.push({
        year: y,
        label: y === 0 ? "Start" : `Yr ${y}`,
        invested,
        fd: getValue(fdPt),
        rd: getValue(rdPt),
        sip: getValue(sipPt),
        ppf: getValue(ppfPt),
        // Range array [min, max] for shaded area
        sipRange: [consVal, optVal],
        // Full points for rich tooltip
        raw: {
          fd: fdPt,
          rd: rdPt,
          sip: sipPt,
          ppf: ppfPt,
        },
      });
    }
    return data;
  }, [calculationResult, years, viewMode]);

  // 4. Handlers
  const handleToggleInstrument = (inst: string) => {
    if (selectedInstruments.includes(inst)) {
      if (selectedInstruments.length > 1) {
        setSelectedInstruments(selectedInstruments.filter((i) => i !== inst));
      }
    } else {
      setSelectedInstruments([...selectedInstruments, inst]);
    }
  };

  const handleCustomRateChange = (inst: string, val: number) => {
    setCustomRates((prev) => ({
      ...prev,
      [inst]: val,
    }));
  };

  const handleResetDefaults = () => {
    setLumpsum(0);
    setMonthly(10000);
    setYears(10);
    setStepUp(10);
    setTaxSlab(0.3);
    setInflation(defaults.inflation);
    setIsSenior(false);
    setSelectedInstruments(["fd", "rd", "sip", "ppf"]);
    setCustomRates({
      fd: defaults.rates.fd,
      rd: defaults.rates.rd,
      sip: defaults.rates.sip,
      ppf: defaults.rates.ppf,
    });
    setExpenseRatioPct(defaults.expenseRatioDefaults.direct);
    setViewMode("real");
    setToastMessage("Reset all parameters to default illustrative values");
  };

  const handleShare = async () => {
    // The clipboard API rejects on an insecure origin or when permission is
    // denied. The success toast used to appear regardless.
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToastMessage("Link with your exact inputs copied to clipboard");
    } catch {
      setToastMessage("Could not copy automatically. Copy the address bar instead.");
    }
  };

  const handleSaveScenario = () => {
    try {
      const existingRaw = localStorage.getItem("growwise_saved_scenarios");
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newScenario = {
        id: `scen_${Date.now()}`,
        name: `${years}Y: ${formatCompactINR(effectiveMonthly)}/m + ${formatCompactINR(effectiveLumpsum)}`,
        createdAt: new Date().toISOString(),
        inputs: {
          lumpsum: effectiveLumpsum,
          monthly: effectiveMonthly,
          years,
          stepUp,
          taxSlab,
          inflation,
          isSenior,
          selectedInstruments,
          customRates,
        },
      };
      localStorage.setItem("growwise_saved_scenarios", JSON.stringify([newScenario, ...existing]));
      setToastMessage("Scenario saved to your profile!");
    } catch {
      setToastMessage("Failed to save scenario locally.");
    }
  };

  const handleExport = () => {
    window.print();
  };

  // Top summary metrics
  const verdict = calculationResult.verdict;
  const bestInstResult = calculationResult.results[verdict.bestInstrumentId];
  const fdResult = calculationResult.results.fd;
  const bestAdvantage = verdict.bestAdvantageOverFd ?? 0;
  const bestAdvantagePercent = verdict.bestAdvantagePercent ?? 0;

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-control bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-2xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400 mb-1">
            <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Live Investment Intelligence
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Master Comparator
          </h1>
          <p className="text-sm text-muted mt-1">
            Compare FD, RD, SIP, and PPF on one interactive graph with unified cash flows, post-tax
            deductions, and CPI deflation.
          </p>
        </div>

        {/* Action Buttons: Share, Save, Export */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
            title="Copy shareable link with current inputs"
          >
            <Share2 className="w-3.5 h-3.5 text-muted" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={handleSaveScenario}
            className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
            title="Save this simulation scenario"
          >
            <Bookmark className="w-3.5 h-3.5 text-muted" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
            title="Export clean view / Print"
          >
            <Printer className="w-3.5 h-3.5 text-muted" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="p-2 rounded-control border border-border bg-card hover:bg-page text-muted hover:text-body transition-colors"
            title="Reset to defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 4:8 Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ================= LEFT PANEL: PARAMETERS (4 cols) ================= */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-primary dark:text-indigo-400" />
                <h2 className="text-sm font-bold text-body uppercase tracking-wider">
                  Cash Flow Parameters
                </h2>
              </div>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-pill">
                Unified
              </span>
            </div>

            {/* Validation warning if both inputs are 0 */}
            {!isInputValid && (
              <div className="p-3 rounded-control bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Please enter an Initial Lumpsum or Monthly Contribution &gt; 0.</span>
              </div>
            )}

            {/* Parameter 1: Initial Lumpsum */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="lumpsum-input" className="text-xs font-semibold text-body">
                  Initial Lumpsum (Month 0)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">
                    ₹
                  </span>
                  <input
                    id="lumpsum-input"
                    type="text"
                    value={formatIndianGrouping(lumpsum)}
                    onChange={(e) => setLumpsum(Math.max(0, parseINR(e.target.value)))}
                    className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary tabular-nums"
                    data-numeric="tabular"
                  />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="2500000"
                step="25000"
                value={lumpsum}
                onChange={(e) => setLumpsum(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                {[0, 50000, 100000, 200000, 500000, 1000000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLumpsum(val)}
                    className={`px-2 py-0.5 rounded-pill text-xs font-medium transition-colors shrink-0 ${
                      lumpsum === val
                        ? "bg-primary text-white font-semibold shadow-xs"
                        : "bg-page text-muted hover:text-body border border-border"
                    }`}
                  >
                    {val === 0 ? "₹0" : formatCompactINR(val)}
                  </button>
                ))}
              </div>
            </div>

            {/* Parameter 2: Monthly Deposit */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="monthly-input" className="text-xs font-semibold text-body">
                  Monthly Contribution
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">
                    ₹
                  </span>
                  <input
                    id="monthly-input"
                    type="text"
                    value={formatIndianGrouping(monthly)}
                    onChange={(e) => setMonthly(Math.max(0, parseINR(e.target.value)))}
                    className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary tabular-nums"
                    data-numeric="tabular"
                  />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="150000"
                step="1000"
                value={monthly}
                onChange={(e) => setMonthly(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
              />
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                {[2500, 5000, 10000, 25000, 50000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMonthly(val)}
                    className={`px-2 py-0.5 rounded-pill text-xs font-medium transition-colors shrink-0 ${
                      monthly === val
                        ? "bg-primary text-white font-semibold shadow-xs"
                        : "bg-page text-muted hover:text-body border border-border"
                    }`}
                  >
                    {formatCompactINR(val)}
                  </button>
                ))}
              </div>
            </div>

            {/* Parameter 3 & 4: Horizon & Annual Step-Up */}
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-body">Horizon</span>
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
                  className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-xs text-muted pt-0.5">
                  {[3, 5, 10, 15, 20].map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setYears(y)}
                      className="hover:text-body underline decoration-dotted"
                    >
                      {y}y
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-body">Annual Step-up</span>
                  <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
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
                  className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
                />
                <span className="text-xs text-muted block leading-tight pt-0.5">
                  Applies to SIP &amp; RD
                </span>
              </div>
            </div>

            {/* Instrument Selection & Editable Yields */}
            <div className="space-y-3 pt-3 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-body">
                  Compare Instruments
                </span>
                <span className="text-xs text-muted">Editable gross %</span>
              </div>

              {/* Instrument 1: Bank FD */}
              <div
                className={`p-3 rounded-control border transition-all ${
                  selectedInstruments.includes("fd")
                    ? "border-instrument-fd bg-blue-500/5 dark:bg-blue-500/10"
                    : "border-border bg-page opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedInstruments.includes("fd")}
                      onChange={() => handleToggleInstrument("fd")}
                      className="w-4 h-4 rounded text-instrument-fd accent-instrument-fd cursor-pointer"
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-instrument-fd"></span>
                    <span className="text-xs font-bold text-body">Bank FD</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="15"
                      value={customRates.fd}
                      onChange={(e) => handleCustomRateChange("fd", Number(e.target.value))}
                      className="w-14 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-blue-600 dark:text-blue-400 tabular-nums"
                    />
                    <span className="text-xs font-medium text-muted">%</span>
                  </div>
                </div>
                <span className="text-xs text-muted pl-6 block pt-0.5">
                  Quarterly compounding; taxed at marginal slab rate.
                </span>
              </div>

              {/* Instrument 2: Bank RD */}
              <div
                className={`p-3 rounded-control border transition-all ${
                  selectedInstruments.includes("rd")
                    ? "border-instrument-rd bg-teal-500/5 dark:bg-teal-500/10"
                    : "border-border bg-page opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedInstruments.includes("rd")}
                      onChange={() => handleToggleInstrument("rd")}
                      className="w-4 h-4 rounded text-instrument-rd accent-instrument-rd cursor-pointer"
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-instrument-rd"></span>
                    <span className="text-xs font-bold text-body">Bank RD</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="15"
                      value={customRates.rd}
                      onChange={(e) => handleCustomRateChange("rd", Number(e.target.value))}
                      className="w-14 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-teal-600 dark:text-teal-400 tabular-nums"
                    />
                    <span className="text-xs font-medium text-muted">%</span>
                  </div>
                </div>
                <span className="text-xs text-muted pl-6 block pt-0.5">
                  Monthly recurring deposit with quarterly credit.
                </span>
              </div>

              {/* Instrument 3: Mutual Fund SIP */}
              <div
                className={`p-3 rounded-control border transition-all ${
                  selectedInstruments.includes("sip")
                    ? "border-instrument-sip bg-green-500/5 dark:bg-green-500/10"
                    : "border-border bg-page opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedInstruments.includes("sip")}
                      onChange={() => handleToggleInstrument("sip")}
                      className="w-4 h-4 rounded text-instrument-sip accent-instrument-sip cursor-pointer"
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-instrument-sip"></span>
                    <span className="text-xs font-bold text-body">Equity SIP (MF)</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="30"
                      value={customRates.sip}
                      onChange={(e) => handleCustomRateChange("sip", Number(e.target.value))}
                      className="w-14 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-green-600 dark:text-green-400 tabular-nums"
                    />
                    <span className="text-xs font-medium text-muted">%</span>
                  </div>
                </div>
                <span className="text-xs text-muted pl-6 block pt-0.5 tabular-nums">
                  {customRates.sip.toFixed(1)}% gross,{" "}
                  {(customRates.sip - expenseRatioPct).toFixed(1)}% after{" "}
                  {expenseRatioPct.toFixed(2)}% cost
                </span>
                <div className="mt-2 pl-6 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExpenseRatioPct(defaults.expenseRatioDefaults.direct)}
                      className={`px-2 py-0.5 rounded-pill text-xs font-semibold border transition-colors ${
                        expenseRatioPct === defaults.expenseRatioDefaults.direct
                          ? "bg-instrument-sip text-white border-instrument-sip"
                          : "bg-card text-muted border-border hover:text-body"
                      }`}
                    >
                      Direct ({defaults.expenseRatioDefaults.direct}%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpenseRatioPct(defaults.expenseRatioDefaults.regular)}
                      className={`px-2 py-0.5 rounded-pill text-xs font-semibold border transition-colors ${
                        expenseRatioPct === defaults.expenseRatioDefaults.regular
                          ? "bg-instrument-sip text-white border-instrument-sip"
                          : "bg-card text-muted border-border hover:text-body"
                      }`}
                    >
                      Regular ({defaults.expenseRatioDefaults.regular}%)
                    </button>
                    <div className="flex items-center gap-1 ml-auto">
                      <input
                        type="number"
                        aria-label="Equity expense ratio percent"
                        step="0.1"
                        min="0"
                        max="5"
                        value={expenseRatioPct}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (Number.isFinite(v)) {
                            setExpenseRatioPct(Math.min(5, Math.max(0, v)));
                          }
                        }}
                        className="w-14 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-body tabular-nums"
                      />
                      <span className="text-xs text-muted">%</span>
                    </div>
                  </div>
                  <span className="text-xs text-muted block">
                    Yearly fund cost. It lowers your return.
                  </span>
                </div>
                <span className="text-xs text-muted pl-6 block pt-1">
                  Section 112A LTCG (12.5% &gt; ₹1.25L exemption/yr).
                </span>
              </div>

              {/* Instrument 4: Govt PPF */}
              <div
                className={`p-3 rounded-control border transition-all ${
                  selectedInstruments.includes("ppf")
                    ? "border-instrument-ppf bg-purple-500/5 dark:bg-purple-500/10"
                    : "border-border bg-page opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedInstruments.includes("ppf")}
                      onChange={() => handleToggleInstrument("ppf")}
                      className="w-4 h-4 rounded text-instrument-ppf accent-instrument-ppf cursor-pointer"
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-instrument-ppf"></span>
                    <span className="text-xs font-bold text-body">Govt PPF</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-purple-700 dark:text-purple-300 tabular-nums">
                      {defaults.rates.ppf}%
                    </span>
                    <span className="text-xs px-1 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold">
                      Notified
                    </span>
                  </div>
                </div>
                <div className="mt-2 p-2 rounded bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 leading-tight">
                  PPF has an annual statutory cap of ₹1,50,000 and 15-year tenure lock-in. Excess
                  deposits are rejected.
                </div>
              </div>
            </div>
          </div>

          {/* Reality Check Card: Tax Slab & Inflation */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-body uppercase tracking-wider">
                  Reality Check Anchor
                </h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-pill bg-page border border-border text-muted">
                FY 2026-27 CBDT
              </span>
            </div>

            {/* Marginal Tax Slab Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tax-slab-select" className="text-xs font-semibold text-body">
                  Your Marginal Tax Bracket
                </label>
                <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
                  {(taxSlab * 100).toFixed(0)}% Slab
                </span>
              </div>
              <select
                id="tax-slab-select"
                value={taxSlab}
                onChange={(e) => setTaxSlab(Number(e.target.value))}
                className="w-full text-xs font-medium py-2 px-3 rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary"
              >
                <option value={0.0}>0% Slab (Zero tax / Below basic exemption)</option>
                <option value={0.05}>5% Slab + 4% Cess (5.20% Effective)</option>
                <option value={0.1}>10% Slab + 4% Cess (10.40% Effective)</option>
                <option value={0.15}>15% Slab + 4% Cess (15.60% Effective)</option>
                <option value={0.2}>20% Slab + 4% Cess (20.80% Effective)</option>
                <option value={0.3}>30% Slab + 4% Cess (31.20% Effective)</option>
              </select>
              <p className="text-xs text-muted leading-relaxed">
                Applies to Bank FD and RD interest. Equity mutual funds follow Section 112A rules
                (12.5% LTCG above ₹1.25L).
              </p>
              <div className="space-y-1 rounded-control border border-border bg-page p-2.5 text-xs text-muted leading-relaxed">
                <p>
                  TDS is advance tax deducted by the bank. Your final tax is based on your slab.
                </p>
                <p>
                  If your total taxable income is within the Section 87A rebate limit, FD interest
                  may attract little or no tax. Check your own situation.
                </p>
              </div>
            </div>

            {/* Inflation Slider */}
            <div className="space-y-1.5 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-body">Long-Term Inflation (CPI)</label>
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
              <div className="flex justify-between text-xs text-muted">
                <span>0% (Nominal)</span>
                <span>6% (Historical CPI)</span>
                <span>12% (High drag)</span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Discounts headline returns to compute true purchasing power in today's rupee terms:{" "}
                <code>Real = Post-Tax / (1 + i)^t</code>.
              </p>
            </div>

            {/* Senior Citizen Toggle */}
            <div className="flex items-center justify-between p-3 rounded-control bg-page border border-border">
              <div>
                <span className="text-xs font-semibold text-body block">
                  Senior Citizen (≥ 60 Years)
                </span>
                <span className="text-xs text-muted">
                  Adds +{defaults.seniorBonus}% preferential rate to FD &amp; RD
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSenior}
                  onChange={(e) => setIsSenior(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>
        </aside>

        {/* ================= RIGHT PANEL: RESULTS & GRAPHS (8 cols) ================= */}
        <section className="lg:col-span-8 space-y-6">
          {/* Top Wealth Preserver & Generator Strip */}
          <div className="p-4 sm:p-5 rounded-card bg-emerald-950 text-emerald-50 border border-emerald-800 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-control bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <Award className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block">
                  Top Wealth Preserver &amp; Generator
                </span>
                <p className="text-base sm:text-lg font-bold text-white">
                  {bestInstResult?.label} delivers{" "}
                  <span className="text-emerald-300 font-extrabold tabular-nums">
                    {formatCompactINR(verdict.bestRealValue)}
                  </span>{" "}
                  real wealth
                </p>
                {fdResult && verdict.bestInstrumentId !== "fd" && (
                  <p className="text-xs text-emerald-200 mt-0.5">
                    Beats Bank FD by{" "}
                    <strong className="text-white font-bold tabular-nums">
                      +{formatCompactINR(bestAdvantage)} (+{bestAdvantagePercent.toFixed(1)}%)
                    </strong>{" "}
                    net of {taxSlab * 100}% tax &amp; {inflation}% inflation.
                  </p>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col items-baseline sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 sm:border-l border-emerald-800/80 sm:pl-5 shrink-0">
              <span className="text-xs text-emerald-300 font-medium">Net Real XIRR</span>
              <span className="text-lg font-extrabold text-white tabular-nums">
                {bestInstResult
                  ? `${(bestInstResult.summary.realReturn * 100).toFixed(1)}% / yr`
                  : "N/A"}
              </span>
            </div>
          </div>

          {/* Master Growth Race Chart Card */}
          <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            {/* Chart Header & View Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-body">
                  Corpus Trajectory Over {years} Years
                </h2>
                <p className="text-xs text-muted">
                  Interactive multi-line trajectory comparing actual purchasing power
                </p>
              </div>

              {/* View Switcher: Headline | After-Tax | Real */}
              <div className="flex items-center p-1 rounded-control bg-page border border-border self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("nominal")}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                    viewMode === "nominal"
                      ? "bg-card text-body shadow-xs"
                      : "text-muted hover:text-body"
                  }`}
                >
                  Headline
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("taxed")}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                    viewMode === "taxed"
                      ? "bg-card text-body shadow-xs"
                      : "text-muted hover:text-body"
                  }`}
                >
                  After Tax
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("real")}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                    viewMode === "real"
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted hover:text-body"
                  }`}
                >
                  Real (Today&apos;s ₹)
                </button>
              </div>
            </div>

            {/* Chart Legend with Token Swatches */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              {selectedInstruments.includes("fd") && (
                <div className="flex items-center gap-1.5 text-body">
                  <span className="w-3.5 h-1 bg-instrument-fd rounded-full"></span>
                  <span className="font-semibold">Bank FD</span>
                </div>
              )}
              {selectedInstruments.includes("rd") && (
                <div className="flex items-center gap-1.5 text-body">
                  <span className="w-3.5 h-0.5 border-t-2 border-dashed border-instrument-rd"></span>
                  <span className="font-semibold">Bank RD</span>
                </div>
              )}
              {selectedInstruments.includes("sip") && (
                <div className="flex items-center gap-1.5 text-body">
                  <span className="w-3.5 h-1 bg-instrument-sip rounded-full"></span>
                  <span className="font-bold text-green-700 dark:text-green-400">
                    Equity SIP (± Scenario Band)
                  </span>
                </div>
              )}
              {selectedInstruments.includes("ppf") && (
                <div className="flex items-center gap-1.5 text-body">
                  <span className="w-3.5 h-0.5 border-t-2 border-dotted border-instrument-ppf"></span>
                  <span className="font-semibold">Govt PPF</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-muted">
                <span className="w-3.5 h-0.5 border-t border-dashed border-slate-400"></span>
                <span>Invested Baseline</span>
              </div>
            </div>

            {/* Recharts Dual Axis / Growth Race Chart */}
            <div className="w-full h-[360px] select-none pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis
                    dataKey="label"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickFormatter={(val) => formatCompactINR(val)}
                    width={65}
                  />
                  <Tooltip
                    content={
                      <CustomChartTooltip
                        viewMode={viewMode}
                        inflation={inflation}
                        taxSlab={taxSlab}
                      />
                    }
                  />

                  {/* Shaded SIP Scenario Dispersion Band */}
                  {selectedInstruments.includes("sip") && (
                    <Area
                      type="monotone"
                      dataKey="sipRange"
                      fill="#16A34A"
                      fillOpacity={0.12}
                      stroke="none"
                      isAnimationActive={false}
                    />
                  )}

                  {/* Baseline: Invested Principal */}
                  <Line
                    type="monotone"
                    dataKey="invested"
                    stroke="#64748B"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />

                  {/* Instrument Lines */}
                  {selectedInstruments.includes("fd") && (
                    <Line
                      type="monotone"
                      dataKey="fd"
                      stroke="#2563EB"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}

                  {selectedInstruments.includes("rd") && (
                    <Line
                      type="monotone"
                      dataKey="rd"
                      stroke="#0D9488"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}

                  {selectedInstruments.includes("ppf") && (
                    <Line
                      type="monotone"
                      dataKey="ppf"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      strokeDasharray="8 3 2 3"
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}

                  {selectedInstruments.includes("sip") && (
                    <Line
                      type="monotone"
                      dataKey="sip"
                      stroke="#16A34A"
                      strokeWidth={3}
                      dot={{ r: 3.5, fill: "#16A34A", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                      isAnimationActive={false}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* SEBI Statutory Notice Banner Under Chart */}
            <div className="p-3.5 rounded-control bg-amber-500/10 border border-amber-500/20 text-body flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-muted leading-relaxed">
                <strong className="text-body font-semibold">SEBI Statutory Notice:</strong> Mutual
                fund investments are subject to market risks. Read all scheme-related documents
                carefully. 12% is an editable illustrative assumption and is not a promised or
                guaranteed return. Equity market returns may fluctuate and can be negative in the
                short term.
              </div>
            </div>
          </div>

          {/* Structured Verdict Card (from Engine) */}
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
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-body">
                What this simulation means for your wealth
              </h3>
            </div>

            <p className="text-sm text-body leading-relaxed">
              In this scenario, <strong className="font-bold">{bestInstResult?.label}</strong>{" "}
              delivers{" "}
              <strong className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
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
                  less than the others because of the ₹1.5 lakh yearly limit, so instruments are
                  ranked by real return, not final value.
                </p>
              )}

            {verdict.instrumentsLosingPurchasingPower.length > 0 && (
              <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                Note:{" "}
                {verdict.instrumentsLosingPurchasingPower
                  .map((i) => calculationResult.results[i]?.label)
                  .join(", ")}{" "}
                fail to beat inflation after accounting for your {taxSlab * 100}% tax slab,
                resulting in negative real returns against inflation.
              </p>
            )}

            <div className="pt-2 text-xs text-muted flex items-center gap-1.5 border-t border-border">
              <Info className="w-3.5 h-3.5 text-muted shrink-0" />
              <span>
                Over short horizons (under 3 years), market volatility can outweigh expected gains.
                Over long periods, equity has historically beaten inflation, with large
                year-to-year swings, and is not guaranteed to.
              </span>
            </div>
          </div>

          {/* 4 Modular Scorecards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedInstruments.map((instId) => {
              const res = calculationResult.results[instId];
              if (!res) return null;
              return (
                <InstrumentScorecard
                  key={instId}
                  result={res}
                  viewMode={viewMode}
                  taxSlab={taxSlab}
                />
              );
            })}
          </div>

          {/* Full Comparison Table (Collapsible) */}
          <div className="rounded-card border border-border bg-card shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setTableExpanded(!tableExpanded)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-page transition-colors"
            >
              <div>
                <h3 className="text-sm font-bold text-body">
                  Year-by-Year Trajectory &amp; Tax Treatment Matrix
                </h3>
                <p className="text-xs text-muted">
                  View annual corpus accumulation and statutory features side-by-side
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-primary dark:text-indigo-400">
                <span>{tableExpanded ? "Collapse" : "Expand Table"}</span>
                {tableExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </div>
            </button>

            {tableExpanded && (
              <div className="border-t border-border p-4 sm:p-6 space-y-6">
                {/* Annual Series Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted uppercase font-bold bg-page">
                        <th className="py-2.5 px-3">Timeline</th>
                        <th className="py-2.5 px-3">Invested Principal</th>
                        {selectedInstruments.includes("fd") && (
                          <th className="py-2.5 px-3 text-instrument-fd">
                            FD ({viewMode.toUpperCase()})
                          </th>
                        )}
                        {selectedInstruments.includes("rd") && (
                          <th className="py-2.5 px-3 text-instrument-rd">
                            RD ({viewMode.toUpperCase()})
                          </th>
                        )}
                        {selectedInstruments.includes("sip") && (
                          <th className="py-2.5 px-3 text-instrument-sip">
                            SIP ({viewMode.toUpperCase()})
                          </th>
                        )}
                        {selectedInstruments.includes("ppf") && (
                          <th className="py-2.5 px-3 text-instrument-ppf">
                            PPF ({viewMode.toUpperCase()})
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border tabular-nums font-medium text-body">
                      {chartData.map((row) => (
                        <tr key={row.year} className="hover:bg-page transition-colors">
                          <td className="py-2 px-3 font-semibold">{row.label}</td>
                          <td className="py-2 px-3 text-muted">
                            {formatINR(Math.round(row.invested))}
                          </td>
                          {selectedInstruments.includes("fd") && (
                            <td className="py-2 px-3">{formatINR(Math.round(row.fd))}</td>
                          )}
                          {selectedInstruments.includes("rd") && (
                            <td className="py-2 px-3">{formatINR(Math.round(row.rd))}</td>
                          )}
                          {selectedInstruments.includes("sip") && (
                            <td className="py-2 px-3 font-bold text-green-700 dark:text-green-400">
                              {formatINR(Math.round(row.sip))}
                            </td>
                          )}
                          {selectedInstruments.includes("ppf") && (
                            <td className="py-2 px-3 text-purple-700 dark:text-purple-400">
                              {formatINR(Math.round(row.ppf))}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Institutional Features Comparison Matrix */}
                <div className="pt-4 border-t border-border space-y-3">
                  <h4 className="text-xs font-bold text-body uppercase tracking-wider">
                    Institutional Features &amp; Statutory Regulations (FY 2026-27)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-border">
                      <thead>
                        <tr className="bg-page text-body font-bold border-b border-border">
                          <th className="p-3">Asset Class</th>
                          <th className="p-3">Risk Rating</th>
                          <th className="p-3">Tenure &amp; Lock-in</th>
                          <th className="p-3">Tax Treatment</th>
                          <th className="p-3 text-right">Net Real CAGR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border text-muted">
                        <tr>
                          <td className="p-3 font-bold text-body">Equity SIP (Mutual Funds)</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-pill bg-red-500/10 text-red-600 font-semibold text-xs">
                              High (Market-linked)
                            </span>
                          </td>
                          <td className="p-3">Open-ended (No statutory lock-in)</td>
                          <td className="p-3">12.5% LTCG above ₹1.25L exemption; STCG @ 20%</td>
                          <td className="p-3 text-right font-bold text-green-600 tabular-nums">
                            {calculationResult.results.sip
                              ? `${(calculationResult.results.sip.summary.realReturn * 100).toFixed(1)}% / yr`
                              : "N/A"}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-body">Public Provident Fund (PPF)</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 font-semibold text-xs">
                              Zero (Sovereign Guarantee)
                            </span>
                          </td>
                          <td className="p-3">15 Years mandatory</td>
                          <td className="p-3">Exempt-Exempt-Exempt (EEE); 0% tax friction</td>
                          <td className="p-3 text-right font-bold text-purple-600 tabular-nums">
                            {calculationResult.results.ppf
                              ? `${(calculationResult.results.ppf.summary.realReturn * 100).toFixed(1)}% / yr`
                              : "N/A"}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-body">Bank Fixed Deposit (FD)</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-pill bg-blue-500/10 text-blue-600 font-semibold text-xs">
                              Very Low (DICGC ₹5L cover)
                            </span>
                          </td>
                          <td className="p-3">7 days to 10 years</td>
                          <td className="p-3">
                            Taxed at Marginal Slab rate; 10% TDS under Sec 194A
                          </td>
                          <td className="p-3 text-right font-bold text-red-600 tabular-nums">
                            {calculationResult.results.fd
                              ? `${(calculationResult.results.fd.summary.realReturn * 100).toFixed(1)}% / yr`
                              : "N/A"}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-body">Bank Recurring Deposit (RD)</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-pill bg-teal-500/10 text-teal-600 font-semibold text-xs">
                              Very Low (DICGC ₹5L cover)
                            </span>
                          </td>
                          <td className="p-3">6 months to 10 years</td>
                          <td className="p-3">
                            Taxed at Marginal Slab rate; 10% TDS under Sec 194A
                          </td>
                          <td className="p-3 text-right font-bold text-red-600 tabular-nums">
                            {calculationResult.results.rd
                              ? `${(calculationResult.results.rd.summary.realReturn * 100).toFixed(1)}% / yr`
                              : "N/A"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

// ================= SCORECARD COMPONENT =================
interface ScorecardProps {
  result: CalculationResult;
  viewMode: ViewMode;
  taxSlab: number;
}

const InstrumentScorecard: React.FC<ScorecardProps> = ({ result, taxSlab }) => {
  const { summary, instrumentId, label } = result;
  const rule = getInstrumentRule(instrumentId);

  const isRealGain = summary.realProfit >= 0;
  const realColor = isRealGain
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-red-600 dark:text-red-400";
  const borderColor =
    instrumentId === "fd"
      ? "border-instrument-fd/40"
      : instrumentId === "rd"
        ? "border-instrument-rd/40"
        : instrumentId === "sip"
          ? "border-instrument-sip/40"
          : "border-instrument-ppf/40";

  // Calculate percentages for the mini waterfall bar
  const total = summary.headlineValue > 0 ? summary.headlineValue : 1;
  const investedPct = Math.min(100, (summary.totalInvested / total) * 100);
  const gainPct = Math.max(0, (summary.headlineProfit / total) * 100);
  const taxPct = Math.max(0, (summary.taxImpact / total) * 100);

  return (
    <div
      className={`p-5 rounded-card border bg-card shadow-sm space-y-4 ${borderColor} relative overflow-hidden`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted block">
            {rule?.riskLevel === "high"
              ? "Market Linked"
              : rule?.riskLevel === "very_low"
                ? "DICGC Insured"
                : "Sovereign"}
          </span>
          <h4 className="text-base font-bold text-body leading-tight">{label}</h4>
          <span className="text-xs text-muted">
            {instrumentId === "ppf"
              ? "EEE 100% Tax-Free"
              : instrumentId === "sip"
                ? "12.5% LTCG above ₹1.25L"
                : `Taxed at ${(taxSlab * 100).toFixed(0)}% slab rate`}
          </span>
        </div>

        <span
          className={`text-xs px-2 py-0.5 rounded-pill font-semibold border ${
            rule?.riskLevel === "high"
              ? "bg-red-500/10 text-red-600 border-red-500/20"
              : rule?.riskLevel === "very_low"
                ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                : "bg-purple-500/10 text-purple-600 border-purple-500/20"
          }`}
        >
          {rule?.riskLevel === "high"
            ? "High Risk"
            : rule?.riskLevel === "very_low"
              ? "Low Risk"
              : "Sovereign"}
        </span>
      </div>

      {/* Real Purchasing Power (Today's Money) */}
      <div className="space-y-0.5">
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-extrabold tabular-nums ${realColor}`}>
            {formatCompactINR(summary.realValue)}
          </span>
          <span className="text-xs text-muted font-medium">in today&apos;s money</span>
        </div>
        <div className={`flex items-center gap-1 text-xs font-semibold ${realColor} tabular-nums`}>
          {isRealGain ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          <span>
            {isRealGain ? "+" : ""}
            {formatCompactINR(summary.realProfit)} ({(summary.realReturn * 100).toFixed(1)}%/yr
            real)
          </span>
        </div>
      </div>

      {/* Mini Waterfall Journey Bar */}
      {summary.rejectedDeposits > 0 && (
        <div className="p-2.5 rounded-control bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 tabular-nums">
          Cap applied: <strong>{formatINR(Math.round(summary.rejectedDeposits))}</strong> rejected
          above the ₹1.5L yearly limit.
        </div>
      )}
      <div className="p-3 rounded-control bg-page space-y-2 border border-border">
        <div className="flex items-center justify-between text-xs font-bold text-muted uppercase tracking-wider">
          <span>Corpus Journey Breakdown</span>
          <span>{isRealGain ? "Wealth Creator" : "Purchasing Power Drag"}</span>
        </div>

        <div className="w-full h-2 rounded-full overflow-hidden flex bg-border">
          <div
            className="h-full bg-slate-500"
            style={{ width: `${investedPct}%` }}
            title="Invested"
          ></div>
          <div
            className="h-full bg-emerald-500"
            style={{ width: `${gainPct}%` }}
            title="Gross Gain"
          ></div>
          <div
            className="h-full bg-amber-500"
            style={{ width: `${taxPct}%` }}
            title="Tax Drag"
          ></div>
        </div>

        <div className="grid grid-cols-4 gap-1 text-xs tabular-nums">
          <div>
            <span className="text-muted block">Invested</span>
            <strong className="text-body font-semibold">
              {formatCompactINR(summary.totalInvested)}
            </strong>
          </div>
          <div>
            <span className="text-muted block">Gross</span>
            <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">
              +{formatCompactINR(summary.headlineProfit)}
            </strong>
          </div>
          <div>
            <span className="text-muted block">Tax Drag</span>
            <strong className="text-amber-600 dark:text-amber-400 font-semibold">
              -{formatCompactINR(summary.taxImpact)}
            </strong>
          </div>
          <div>
            <span className="text-muted block">Real Base</span>
            <strong className={`font-semibold ${realColor}`}>
              {formatCompactINR(summary.realValue)}
            </strong>
          </div>
        </div>
      </div>

      {/* Bottom strip: Headline & Post-Tax */}
      <div className="flex items-center justify-between text-xs text-muted pt-2 border-t border-border tabular-nums">
        <span>
          Headline:{" "}
          <strong className="text-body font-semibold">
            {formatCompactINR(summary.headlineValue)}
          </strong>
        </span>
        <span>
          Post-Tax:{" "}
          <strong className="text-body font-semibold">
            {formatCompactINR(summary.postTaxValue)}
          </strong>
        </span>
      </div>
    </div>
  );
};

// ================= CUSTOM RECHARTS TOOLTIP =================
interface TooltipPayloadItem {
  name: string;
  value: number;
  dataKey: string;
  color: string;
  payload: {
    year: number;
    label: string;
    invested: number;
    raw: {
      fd?: CalculationResult["series"][0];
      rd?: CalculationResult["series"][0];
      sip?: CalculationResult["series"][0];
      ppf?: CalculationResult["series"][0];
    };
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  viewMode: ViewMode;
  inflation: number;
  taxSlab: number;
}

/** Row order and presentation for each instrument inside the tooltip. */
const TOOLTIP_ROWS = [
  {
    id: "sip" as const,
    label: "Equity SIP",
    dot: "bg-instrument-sip",
    text: "text-green-600 dark:text-green-400",
  },
  {
    id: "ppf" as const,
    label: "Govt PPF",
    dot: "bg-instrument-ppf",
    text: "text-purple-600 dark:text-purple-400",
  },
  {
    id: "fd" as const,
    label: "Bank FD",
    dot: "bg-instrument-fd",
    text: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "rd" as const,
    label: "Bank RD",
    dot: "bg-instrument-rd",
    text: "text-teal-600 dark:text-teal-400",
  },
];

const VIEW_MODE_CAPTION: Record<ViewMode, string> = {
  nominal: "Headline value",
  taxed: "After tax",
  real: "Real value in today's ₹",
};

/**
 * Chart tooltip.
 *
 * Reads the active view mode so the figure matches the line under the
 * cursor. It previously received viewMode but ignored it, always printing
 * the real value even when the chart was showing headline or after-tax.
 */
const CustomChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, viewMode }) => {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0].payload;
  const raw = data.raw;

  const pickValue = (point: CalculationResult["series"][0]): number => {
    if (viewMode === "nominal") return point.headlineValue;
    if (viewMode === "taxed") return point.postTaxValue;
    return point.realValue;
  };

  return (
    <div className="min-w-[250px] space-y-2.5 rounded-card border border-border bg-card/95 p-3.5 text-xs shadow-xl backdrop-blur-md">
      <div className="space-y-1 border-b border-border pb-2">
        <div className="flex items-center justify-between gap-4">
          <span className="font-bold text-body">{data.label}</span>
          <span className="tabular-nums text-muted">
            Invested: {formatCompactINR(data.invested)}
          </span>
        </div>
        <span className="block text-xs font-medium text-muted">
          {VIEW_MODE_CAPTION[viewMode]}
        </span>
      </div>

      <div className="space-y-2">
        {TOOLTIP_ROWS.map((row) => {
          const point = raw[row.id];
          if (!point) return null;

          const value = pickValue(point);
          const erosion = point.headlineValue - point.realValue;

          return (
            <div key={row.id} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${row.dot}`} />
                <span className="font-semibold text-body">{row.label}</span>
              </div>

              <div className="text-right tabular-nums">
                <span className={`block font-bold ${row.text}`}>
                  {formatINR(Math.round(value))}
                </span>
                {viewMode === "real" && erosion > 0 ? (
                  <span className="block text-xs text-red-500">
                    -{formatCompactINR(erosion)} to tax and inflation
                  </span>
                ) : (
                  <span className="block text-xs text-muted">
                    Real: {formatCompactINR(point.realValue)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
