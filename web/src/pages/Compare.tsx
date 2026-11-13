import React from "react";
import { Scale, Sliders, Calendar } from "lucide-react";
import { formatINR } from "../lib/format";

export const Compare: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400 mb-1">
            <Scale className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Comparative Analytics
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body">Master Comparator</h1>
          <p className="text-sm text-muted mt-1">
            Compare FD, RD, SIP, Lumpsum, and PPF on one interactive graph with unified cash flows.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs px-2.5 py-1 rounded-pill bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-medium">
            Phase 1 Feature Target
          </span>
        </div>
      </div>

      {/* Placeholder Control Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-card border border-border bg-card p-4">
          <label className="text-xs font-semibold text-muted uppercase">Initial Lumpsum</label>
          <div className="text-lg font-bold text-body tabular-nums mt-1">{formatINR(100000)}</div>
          <span className="text-xs text-muted">Applied to FD & Lumpsum</span>
        </div>

        <div className="rounded-card border border-border bg-card p-4">
          <label className="text-xs font-semibold text-muted uppercase">Monthly Deposit</label>
          <div className="text-lg font-bold text-body tabular-nums mt-1">{formatINR(10000)}</div>
          <span className="text-xs text-muted">Applied to RD, SIP & PPF</span>
        </div>

        <div className="rounded-card border border-border bg-card p-4">
          <label className="text-xs font-semibold text-muted uppercase">Investment Horizon</label>
          <div className="text-lg font-bold text-body tabular-nums mt-1">10 Years</div>
          <span className="text-xs text-muted">120 monthly cycles</span>
        </div>

        <div className="rounded-card border border-border bg-card p-4">
          <label className="text-xs font-semibold text-muted uppercase">Inflation Assumption</label>
          <div className="text-lg font-bold text-body tabular-nums mt-1">6.0% p.a.</div>
          <span className="text-xs text-muted">Discounts to today's Rupee</span>
        </div>
      </div>

      {/* Graph Area Placeholder */}
      <div className="rounded-card border border-border bg-card p-8 text-center space-y-4 min-h-[380px] flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-full bg-page flex items-center justify-center border border-border text-muted">
          <Sliders className="w-6 h-6 text-primary dark:text-indigo-400" />
        </div>
        <div className="max-w-md space-y-2">
          <h3 className="text-lg font-bold text-body">
            Interactive Comparison Graph Ready to Wire
          </h3>
          <p className="text-sm text-muted">
            The mathematical engine in{" "}
            <code className="text-xs bg-page px-1.5 py-0.5 rounded border border-border">
              @growwise/engine
            </code>{" "}
            outputs month-by-month trajectory series for all 5 instruments. Recharts visualization
            will be connected in Phase 1.
          </p>
        </div>
        <div className="inline-flex items-center space-x-2 text-xs font-semibold text-muted pt-2">
          <Calendar className="w-4 h-4" />
          <span>Single Source of Truth: engine/src/instruments/*</span>
        </div>
      </div>

      {/* Comparison Metrics Table Placeholder */}
      <div className="rounded-card border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-body">Comparison Matrix (Planned Output)</h3>
          <span className="text-xs text-muted">Values will reflect net post-tax & inflation</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted">
                <th className="py-3 px-4">Instrument</th>
                <th className="py-3 px-4">Nominal Rate</th>
                <th className="py-3 px-4">Total Invested</th>
                <th className="py-3 px-4">Pre-Tax Maturity</th>
                <th className="py-3 px-4">Post-Tax Value</th>
                <th className="py-3 px-4 text-emerald-600 dark:text-emerald-400">
                  Real Value (Today's ₹)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body">
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-fd">Bank FD</td>
                <td className="py-3 px-4 tabular-nums">7.10%</td>
                <td className="py-3 px-4 tabular-nums">{formatINR(100000)}</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-rd">Bank RD</td>
                <td className="py-3 px-4 tabular-nums">6.80%</td>
                <td className="py-3 px-4 tabular-nums">{formatINR(1200000)}</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-sip">Mutual Fund SIP</td>
                <td className="py-3 px-4 tabular-nums">12.00%</td>
                <td className="py-3 px-4 tabular-nums">{formatINR(1200000)}</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-ppf">PPF (Sovereign)</td>
                <td className="py-3 px-4 tabular-nums">7.10%</td>
                <td className="py-3 px-4 tabular-nums">{formatINR(1200000)}</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
                <td className="py-3 px-4 text-muted tabular-nums">Phase 1 Calc</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
