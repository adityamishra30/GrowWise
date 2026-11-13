import React from "react";
import { TrendingUp, Percent } from "lucide-react";
import { formatINR } from "../lib/format";

export const RealReturns: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <div className="flex items-center space-x-2 text-semantic-gain mb-1">
          <TrendingUp className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Purchasing Power Analysis
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-body">Real Returns Calculator</h1>
        <p className="text-sm text-muted mt-1">
          Strip away nominal illusions. Discover your true post-tax, inflation-adjusted wealth
          growth.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-card border border-border bg-card p-6 space-y-2">
          <span className="text-xs font-semibold text-muted uppercase">
            1. Pre-Tax Nominal Gain
          </span>
          <div className="text-2xl font-bold text-body tabular-nums">{formatINR(100000)}</div>
          <p className="text-xs text-muted">What banks and distributors highlight on brochures.</p>
        </div>

        <div className="rounded-card border border-border bg-card p-6 space-y-2">
          <span className="text-xs font-semibold text-semantic-loss uppercase">
            2. Post-Tax Gain
          </span>
          <div className="text-2xl font-bold text-body tabular-nums">{formatINR(68800)}</div>
          <p className="text-xs text-muted">After 30% slab rate + 4% cess deduction.</p>
        </div>

        <div className="rounded-card border border-border bg-card p-6 space-y-2">
          <span className="text-xs font-semibold text-semantic-gain uppercase">
            3. Real Value Today
          </span>
          <div className="text-2xl font-bold text-semantic-gain tabular-nums">
            {formatINR(38415)}
          </div>
          <p className="text-xs text-muted">Discounted by 6% inflation over tenure.</p>
        </div>
      </div>

      <div className="rounded-card border border-border bg-card p-8 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-page flex items-center justify-center border border-border text-muted">
          <Percent className="w-6 h-6 text-primary dark:text-indigo-400" />
        </div>
        <h3 className="text-lg font-bold text-body">
          Formula: Real Value = Post-Tax Value ÷ (1 + Inflation)^Years
        </h3>
        <p className="text-sm text-muted max-w-lg mx-auto">
          The calculation engine uses this canonical formula to guarantee that future rupees are
          always represented in today's purchasing power.
        </p>
      </div>
    </div>
  );
};
