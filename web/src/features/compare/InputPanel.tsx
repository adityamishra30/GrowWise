import React from "react";
import { AlertTriangle, Sliders } from "lucide-react";
import { formatCompactINR, formatIndianGrouping, parseINR } from "@growwise/engine";

interface InputPanelProps {
  lumpsum: number;
  setLumpsum: (v: number) => void;
  monthly: number;
  setMonthly: (v: number) => void;
  years: number;
  setYears: (v: number) => void;
  stepUp: number;
  setStepUp: (v: number) => void;
  isInputValid: boolean;
}

const LUMPSUM_PRESETS = [0, 100000, 200000, 500000, 1000000];
const MONTHLY_PRESETS = [2500, 5000, 10000, 25000, 50000];

export const InputPanel: React.FC<InputPanelProps> = ({
  lumpsum,
  setLumpsum,
  monthly,
  setMonthly,
  years,
  setYears,
  stepUp,
  setStepUp,
  isInputValid,
}) => (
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

    {!isInputValid && (
      <div
        role="alert"
        className="p-3 rounded-control bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs flex items-center gap-2"
      >
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>Please enter an Initial Lumpsum or Monthly Contribution &gt; 0.</span>
      </div>
    )}

    {/* Initial Lumpsum */}
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="lumpsum-input" className="text-xs font-semibold text-body">
          Initial Lumpsum (Month 0)
        </label>
        <div className="relative">
          <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
          <input
            id="lumpsum-input"
            type="text"
            inputMode="numeric"
            value={formatIndianGrouping(lumpsum)}
            onChange={(e) => setLumpsum(Math.min(1e11, Math.max(0, parseINR(e.target.value))))}
            className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums focus:outline-none focus:border-primary"
          />
        </div>
      </div>
      <input
        type="range"
        aria-label="Initial lumpsum slider"
        min="0"
        max="2000000"
        step="25000"
        value={Math.min(lumpsum, 2000000)}
        onChange={(e) => setLumpsum(Number(e.target.value))}
        className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
      />
      <div className="flex flex-wrap gap-1.5">
        {LUMPSUM_PRESETS.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setLumpsum(val)}
            className={`px-2 py-0.5 rounded-pill text-xs font-medium transition-colors ${
              lumpsum === val
                ? "bg-primary text-white font-semibold"
                : "bg-page text-muted hover:text-body border border-border"
            }`}
          >
            {val === 0 ? "₹0" : formatCompactINR(val)}
          </button>
        ))}
      </div>
    </div>

    {/* Monthly Deposit */}
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="monthly-input" className="text-xs font-semibold text-body">
          Monthly Contribution
        </label>
        <div className="relative">
          <span className="absolute left-2.5 top-1.5 text-xs text-muted font-semibold">₹</span>
          <input
            id="monthly-input"
            type="text"
            inputMode="numeric"
            value={formatIndianGrouping(monthly)}
            onChange={(e) => setMonthly(Math.min(1e10, Math.max(0, parseINR(e.target.value))))}
            className="w-32 pl-6 pr-2.5 py-1 text-right text-xs font-bold rounded-control border border-border bg-page text-body tabular-nums focus:outline-none focus:border-primary"
          />
        </div>
      </div>
      <input
        type="range"
        aria-label="Monthly contribution slider"
        min="0"
        max="100000"
        step="2500"
        value={Math.min(monthly, 100000)}
        onChange={(e) => setMonthly(Number(e.target.value))}
        className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
      />
      <div className="flex flex-wrap gap-1.5">
        {MONTHLY_PRESETS.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setMonthly(val)}
            className={`px-2 py-0.5 rounded-pill text-xs font-medium transition-colors ${
              monthly === val
                ? "bg-primary text-white font-semibold"
                : "bg-page text-muted hover:text-body border border-border"
            }`}
          >
            {formatCompactINR(val)}
          </button>
        ))}
      </div>
    </div>

    {/* Horizon & Annual Step-Up */}
    <div className="grid grid-cols-2 gap-4 pt-1">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="years-slider" className="text-xs font-semibold text-body">
            Horizon
          </label>
          <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
            {years} Yr{years > 1 ? "s" : ""}
          </span>
        </div>
        <input
          id="years-slider"
          type="range"
          min="1"
          max="30"
          step="1"
          value={Math.min(years, 30)}
          onChange={(e) => setYears(Number(e.target.value))}
          className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="stepup-slider" className="text-xs font-semibold text-body">
            Step-Up
          </label>
          <span className="text-xs font-bold text-primary dark:text-indigo-400 tabular-nums">
            {stepUp}%/yr
          </span>
        </div>
        <input
          id="stepup-slider"
          type="range"
          min="0"
          max="25"
          step="1"
          value={Math.min(stepUp, 25)}
          onChange={(e) => setStepUp(Number(e.target.value))}
          className="w-full accent-primary h-1.5 bg-page rounded-lg cursor-pointer"
        />
      </div>
    </div>
  </div>
);
