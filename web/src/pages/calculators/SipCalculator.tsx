import React from "react";
import { TrendingUp, Info } from "lucide-react";
import { formatINR } from "../../lib/format";

export const SipCalculator: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <div className="flex items-center space-x-2 text-instrument-sip mb-1">
          <TrendingUp className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Equity Wealth Creation</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-body">
          Mutual Fund SIP Calculator
        </h1>
        <p className="text-sm text-muted mt-1">
          Simulates monthly mutual fund investments with step-up increments and post-July 2024 LTCG
          (12.5% above ₹1.25L).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-card border border-border bg-card p-6 space-y-4">
          <h3 className="text-base font-bold text-body">Parameters</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Monthly SIP (₹)</label>
              <input
                type="text"
                disabled
                value={formatINR(10000)}
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold tabular-nums cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">
                Expected Return (% p.a.)
              </label>
              <input
                type="text"
                disabled
                value="12.00%"
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold tabular-nums cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">
                Annual Step-Up (%)
              </label>
              <input
                type="text"
                disabled
                value="10%"
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold tabular-nums cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Tenure</label>
              <input
                type="text"
                disabled
                value="10 Years (120 Months)"
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold cursor-not-allowed"
              />
            </div>
          </div>
          <div className="text-xs text-muted pt-2 border-t border-border flex items-center space-x-1.5">
            <Info className="w-4 h-4 text-amber-500" />
            <span>Applies 12.5% LTCG with ₹1.25L annual exemption.</span>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-card border border-border bg-card p-6 flex flex-col justify-center items-center text-center space-y-3 min-h-[300px]">
          <div className="w-12 h-12 rounded-full bg-page flex items-center justify-center text-instrument-sip border border-border">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-body">SIP Calculation Engine Stub Ready</h3>
          <p className="text-sm text-muted max-w-md">
            Wired to{" "}
            <code className="text-xs bg-page px-1.5 py-0.5 rounded border border-border">
              calculateSIP()
            </code>{" "}
            in engine/src/instruments/sip.ts.
          </p>
        </div>
      </div>
    </div>
  );
};
