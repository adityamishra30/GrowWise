import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatINR } from "@growwise/engine";
import type { CompareResult } from "@growwise/engine";
import type { CompareChartRow, CompareViewMode } from "./useCompareState";

export interface ComparisonTableProps {
  chartData: CompareChartRow[];
  selectedInstruments: string[];
  viewMode: CompareViewMode;
  results: CompareResult["results"];
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  chartData,
  selectedInstruments,
  viewMode,
  results,
}) => {
  const [tableExpanded, setTableExpanded] = useState(false);

  return (
    <div className="rounded-card border border-border bg-card shadow-sm overflow-hidden">
      <button
        type="button"
        aria-expanded={tableExpanded}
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
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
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
                    <td className="py-2 px-3 text-muted">{formatINR(Math.round(row.invested))}</td>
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
                      <span className="px-2 py-0.5 rounded-pill bg-red-500/10 text-red-700 dark:text-red-400 font-semibold text-xs">
                        High (Market-linked)
                      </span>
                    </td>
                    <td className="p-3">Open-ended (No statutory lock-in)</td>
                    <td className="p-3">12.5% LTCG above ₹1.25L exemption; STCG @ 20%</td>
                    <td className="p-3 text-right font-bold text-green-700 dark:text-green-400 tabular-nums">
                      {results.sip
                        ? `${(results.sip.summary.realReturn * 100).toFixed(1)}% / yr`
                        : "N/A"}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-body">Public Provident Fund (PPF)</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
                        Zero (Sovereign Guarantee)
                      </span>
                    </td>
                    <td className="p-3">15 Years mandatory</td>
                    <td className="p-3">Exempt-Exempt-Exempt (EEE); 0% tax friction</td>
                    <td className="p-3 text-right font-bold text-purple-700 dark:text-purple-400 tabular-nums">
                      {results.ppf
                        ? `${(results.ppf.summary.realReturn * 100).toFixed(1)}% / yr`
                        : "N/A"}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-body">Bank Fixed Deposit (FD)</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-pill bg-blue-500/10 text-blue-700 dark:text-blue-400 font-semibold text-xs">
                        Very Low (DICGC ₹5L cover)
                      </span>
                    </td>
                    <td className="p-3">7 days to 10 years</td>
                    <td className="p-3">Taxed at Marginal Slab rate; 10% TDS under Sec 194A</td>
                    <td className="p-3 text-right font-bold text-red-700 dark:text-red-400 tabular-nums">
                      {results.fd
                        ? `${(results.fd.summary.realReturn * 100).toFixed(1)}% / yr`
                        : "N/A"}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-body">Bank Recurring Deposit (RD)</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-pill bg-teal-500/10 text-teal-700 dark:text-teal-400 font-semibold text-xs">
                        Very Low (DICGC ₹5L cover)
                      </span>
                    </td>
                    <td className="p-3">6 months to 10 years</td>
                    <td className="p-3">Taxed at Marginal Slab rate; 10% TDS under Sec 194A</td>
                    <td className="p-3 text-right font-bold text-red-700 dark:text-red-400 tabular-nums">
                      {results.rd
                        ? `${(results.rd.summary.realReturn * 100).toFixed(1)}% / yr`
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
  );
};
