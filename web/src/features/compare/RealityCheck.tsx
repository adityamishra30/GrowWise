import React from "react";
import { Lightbulb } from "lucide-react";

interface RealityCheckProps {
  taxSlab: number;
  setTaxSlab: (v: number) => void;
  inflation: number;
  setInflation: (v: number) => void;
  isSenior: boolean;
  setIsSenior: (v: boolean) => void;
  seniorBonus: number;
}

export const RealityCheck: React.FC<RealityCheckProps> = ({
  taxSlab,
  setTaxSlab,
  inflation,
  setInflation,
  isSenior,
  setIsSenior,
  seniorBonus,
}) => (
  <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
    <div className="flex items-center justify-between pb-2 border-b border-border">
      <div className="flex items-center gap-2">
        <Lightbulb className="w-4 h-4 text-amber-500" />
        <h3 className="text-sm font-bold text-body uppercase tracking-wider">
          Reality Check Anchor
        </h3>
      </div>
      <span className="text-xs font-semibold px-2 py-0.5 rounded-pill bg-page border border-border text-muted">
        FY 2026-27
      </span>
    </div>

    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="tax-slab-select" className="text-xs font-semibold text-body">
          Income Tax Slab (FD / RD)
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
        <option value={0}>0% Slab (Zero tax / Below basic exemption)</option>
        <option value={0.05}>5% Slab + 4% Cess (5.20% Effective)</option>
        <option value={0.1}>10% Slab + 4% Cess (10.40% Effective)</option>
        <option value={0.15}>15% Slab + 4% Cess (15.60% Effective)</option>
        <option value={0.2}>20% Slab + 4% Cess (20.80% Effective)</option>
        <option value={0.3}>30% Slab + 4% Cess (31.20% Effective)</option>
      </select>
      <p className="text-xs text-muted leading-relaxed">
        Applies to Bank FD and RD interest. Equity mutual funds follow Section 112A rules (12.5%
        LTCG above ₹1.25L).
      </p>
      <div className="space-y-1 rounded-control border border-border bg-page p-2.5 text-xs text-muted leading-relaxed">
        <p>TDS is advance tax deducted by the bank. Your final tax is based on your slab.</p>
        <p>
          If your total taxable income is within the Section 87A rebate limit, FD interest may
          attract little or no tax. Check your own situation.
        </p>
      </div>
    </div>

    <div className="space-y-1.5 pt-2 border-t border-border">
      <div className="flex items-center justify-between">
        <label htmlFor="inflation-slider" className="text-xs font-semibold text-body">
          Long-Term Inflation (CPI)
        </label>
        <span className="text-xs font-bold text-red-600 dark:text-red-400 tabular-nums">
          {inflation.toFixed(1)}% / yr
        </span>
      </div>
      <input
        id="inflation-slider"
        type="range"
        min="2"
        max="10"
        step="0.5"
        value={Math.min(10, Math.max(2, inflation))}
        onChange={(e) => setInflation(Number(e.target.value))}
        className="w-full accent-red-500 h-1.5 bg-page rounded-lg cursor-pointer"
      />
    </div>

    <div className="pt-2 border-t border-border">
      <label className="flex items-center justify-between cursor-pointer select-none">
        <div>
          <span className="text-xs font-semibold text-body block">Senior Citizen (60+)</span>
          <span className="text-xs text-muted">
            Adds +{seniorBonus.toFixed(2)}% to FD &amp; RD rates only
          </span>
        </div>
        <input
          type="checkbox"
          checked={isSenior}
          onChange={(e) => setIsSenior(e.target.checked)}
          className="w-4 h-4 rounded accent-primary cursor-pointer"
        />
      </label>
    </div>
  </div>
);
