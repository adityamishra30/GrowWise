import React from "react";
import { Shield, Info } from "lucide-react";
import { formatINR } from "../../lib/format";

export const PpfCalculator: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <div className="flex items-center space-x-2 text-instrument-ppf mb-1">
          <Shield className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Sovereign Small Savings
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-body">
          Public Provident Fund (PPF) Calculator
        </h1>
        <p className="text-sm text-muted mt-1">
          15-year statutory lock-in, annual compounding, and 100% tax-free EEE status with ₹1,50,000
          annual deposit ceiling.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-card border border-border bg-card p-6 space-y-4">
          <h3 className="text-base font-bold text-body">Parameters</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted block mb-1">
                Annual Deposit (₹)
              </label>
              <input
                type="text"
                disabled
                value={formatINR(150000)}
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold tabular-nums cursor-not-allowed"
              />
              <span className="text-xs text-muted">
                Statutory cap: ₹1,50,000 per financial year
              </span>
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">
                Notified Rate (% p.a.)
              </label>
              <input
                type="text"
                disabled
                value="7.10% (Govt Notified)"
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold tabular-nums cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted block mb-1">Tenure</label>
              <input
                type="text"
                disabled
                value="15 Years (180 Months)"
                className="w-full px-3 py-2 rounded-control border border-border bg-page text-body text-sm font-semibold cursor-not-allowed"
              />
            </div>
          </div>
          <div className="text-xs text-muted pt-2 border-t border-border flex items-center space-x-1.5">
            <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Exempt-Exempt-Exempt (EEE) under Sec 80C & Sec 10(11).</span>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-card border border-border bg-card p-6 flex flex-col justify-center items-center text-center space-y-3 min-h-[300px]">
          <div className="w-12 h-12 rounded-full bg-page flex items-center justify-center text-instrument-ppf border border-border">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-body">PPF Calculation Engine Stub Ready</h3>
          <p className="text-sm text-muted max-w-md">
            Wired to{" "}
            <code className="text-xs bg-page px-1.5 py-0.5 rounded border border-border">
              calculatePPF()
            </code>{" "}
            in engine/src/instruments/ppf.ts. Excess deposits above ₹1.5L are rejected by rule.
          </p>
        </div>
      </div>
    </div>
  );
};
