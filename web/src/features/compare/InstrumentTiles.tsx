import React from "react";
import type { DefaultRatesConfig } from "@growwise/engine";

interface InstrumentTilesProps {
  defaults: DefaultRatesConfig;
  selectedInstruments: string[];
  customRates: Record<string, number>;
  expenseRatioPct: number;
  isSenior: boolean;
  onToggleInstrument: (id: string) => void;
  onRateChange: (id: string, val: number) => void;
  onExpenseRatioChange: (val: number) => void;
}

export const InstrumentTiles: React.FC<InstrumentTilesProps> = ({
  defaults,
  selectedInstruments,
  customRates,
  expenseRatioPct,
  isSenior,
  onToggleInstrument,
  onRateChange,
  onExpenseRatioChange,
}) => (
  <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
    <div className="flex items-center justify-between pb-2 border-b border-border">
      <h2 className="text-sm font-bold text-body uppercase tracking-wider">Instruments</h2>
      <span className="text-xs text-muted tabular-nums">As of {defaults.asOf}</span>
    </div>

    {selectedInstruments.length < 2 && (
      <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-control px-3 py-2">
        Select at least 2 instruments to compare them side by side.
      </p>
    )}

    <div className="space-y-3">
      {/* FD */}
      <div
        className={`p-3 rounded-control border transition-all ${
          selectedInstruments.includes("fd")
            ? "border-instrument-fd bg-blue-500/5"
            : "border-border bg-page opacity-60"
        }`}
      >
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selectedInstruments.includes("fd")}
              onChange={() => onToggleInstrument("fd")}
              className="w-4 h-4 rounded accent-instrument-fd cursor-pointer"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-instrument-fd" />
            <span className="text-xs font-bold text-body">Bank FD</span>
          </label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              aria-label="FD interest rate percent"
              step="0.1"
              min="0"
              max="20"
              value={customRates.fd}
              onChange={(e) => onRateChange("fd", Number(e.target.value))}
              className="w-16 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-body tabular-nums"
            />
            <span className="text-xs text-muted">%</span>
          </div>
        </div>
        <span className="text-xs text-muted pl-6 block pt-0.5">
          Illustrative{isSenior ? ` (+${defaults.seniorBonus.toFixed(2)}% senior applied)` : ""}
        </span>
      </div>

      {/* RD */}
      <div
        className={`p-3 rounded-control border transition-all ${
          selectedInstruments.includes("rd")
            ? "border-instrument-rd bg-teal-500/5"
            : "border-border bg-page opacity-60"
        }`}
      >
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selectedInstruments.includes("rd")}
              onChange={() => onToggleInstrument("rd")}
              className="w-4 h-4 rounded accent-instrument-rd cursor-pointer"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-instrument-rd" />
            <span className="text-xs font-bold text-body">Bank RD</span>
          </label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              aria-label="RD interest rate percent"
              step="0.1"
              min="0"
              max="20"
              value={customRates.rd}
              onChange={(e) => onRateChange("rd", Number(e.target.value))}
              className="w-16 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-body tabular-nums"
            />
            <span className="text-xs text-muted">%</span>
          </div>
        </div>
        <span className="text-xs text-muted pl-6 block pt-0.5">
          Illustrative{isSenior ? ` (+${defaults.seniorBonus.toFixed(2)}% senior applied)` : ""}
        </span>
      </div>

      {/* Equity SIP */}
      <div
        className={`p-3 rounded-control border transition-all ${
          selectedInstruments.includes("sip")
            ? "border-instrument-sip bg-green-500/5"
            : "border-border bg-page opacity-60"
        }`}
      >
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selectedInstruments.includes("sip")}
              onChange={() => onToggleInstrument("sip")}
              className="w-4 h-4 rounded accent-instrument-sip cursor-pointer"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-instrument-sip" />
            <span className="text-xs font-bold text-body">Equity SIP (MF)</span>
          </label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              aria-label="Equity SIP expected return percent"
              step="0.5"
              min="1"
              max="30"
              value={customRates.sip}
              onChange={(e) => onRateChange("sip", Number(e.target.value))}
              className="w-16 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-green-600 dark:text-green-400 tabular-nums"
            />
            <span className="text-xs text-muted">%</span>
          </div>
        </div>
        <span className="text-xs text-muted pl-6 block pt-0.5 tabular-nums">
          {customRates.sip.toFixed(1)}% gross, {(customRates.sip - expenseRatioPct).toFixed(1)}%
          after {expenseRatioPct.toFixed(2)}% cost
        </span>
        <div className="mt-2 pl-6 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onExpenseRatioChange(defaults.expenseRatioDefaults.direct)}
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
              onClick={() => onExpenseRatioChange(defaults.expenseRatioDefaults.regular)}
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
                    onExpenseRatioChange(Math.min(5, Math.max(0, v)));
                  }
                }}
                className="w-14 px-1.5 py-0.5 text-right text-xs font-bold rounded border border-border bg-card text-body tabular-nums"
              />
              <span className="text-xs text-muted">%</span>
            </div>
          </div>
          <span className="text-xs text-muted block">Yearly fund cost. It lowers your return.</span>
        </div>
        <span className="text-xs text-muted pl-6 block pt-1">
          Section 112A LTCG (12.5% &gt; ₹1.25L exemption/yr).
        </span>
      </div>

      {/* PPF */}
      <div
        className={`p-3 rounded-control border transition-all ${
          selectedInstruments.includes("ppf")
            ? "border-instrument-ppf bg-purple-500/5"
            : "border-border bg-page opacity-60"
        }`}
      >
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selectedInstruments.includes("ppf")}
              onChange={() => onToggleInstrument("ppf")}
              className="w-4 h-4 rounded accent-instrument-ppf cursor-pointer"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-instrument-ppf" />
            <span className="text-xs font-bold text-body">Govt PPF</span>
          </label>
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-purple-700 dark:text-purple-300 tabular-nums">
              {defaults.rates.ppf}%
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold">
              Notified
            </span>
          </div>
        </div>
        <div className="mt-2 p-2 rounded bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 leading-tight">
          PPF has an annual statutory cap of ₹1,50,000 and 15-year tenure lock-in. Excess deposits
          are rejected.
        </div>
      </div>
    </div>
  </div>
);
