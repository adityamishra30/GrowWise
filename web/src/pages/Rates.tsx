import React from "react";
import { Activity, Clock, ShieldCheck, AlertCircle } from "lucide-react";
import { getDefaultRates, getAllTaxRuleVersions } from "@growwise/engine";

export const Rates: React.FC = () => {
  const defaultRates = getDefaultRates();
  const taxVersions = getAllTaxRuleVersions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <div className="flex items-center space-x-2 text-primary dark:text-indigo-400 mb-1">
          <Activity className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Market & Sovereign Benchmarks
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-body">Live Rates & Tax Regimes</h1>
        <p className="text-sm text-muted mt-1">
          Reference return assumptions and statutory tax parameters used across GrowWise calculation
          engines.
        </p>
      </div>

      {/* Rates Table Card */}
      <div className="rounded-card border border-border bg-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-body">Illustrative & Notified Rates</h3>
            <p className="text-xs text-muted">Configured in engine/src/config/default-rates.json</p>
          </div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-pill bg-page border border-border text-xs text-muted">
            <Clock className="w-3.5 h-3.5 text-primary dark:text-indigo-400" />
            <span>
              As of: <strong className="text-body font-semibold">{defaultRates.asOf}</strong>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted">
                <th className="py-3 px-4">Instrument</th>
                <th className="py-3 px-4">Baseline Rate (% p.a.)</th>
                <th className="py-3 px-4">Senior Citizen Bonus</th>
                <th className="py-3 px-4">Nature</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body">
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-fd">
                  Bank Fixed Deposit (FD)
                </td>
                <td className="py-3 px-4 tabular-nums font-bold">
                  {defaultRates.rates.fd.toFixed(2)}%
                </td>
                <td className="py-3 px-4 tabular-nums text-semantic-gain">
                  +{defaultRates.seniorCitizenBonus.toFixed(2)}%
                </td>
                <td className="py-3 px-4 text-xs text-muted">Illustrative average top bank rate</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-rd">
                  Recurring Deposit (RD)
                </td>
                <td className="py-3 px-4 tabular-nums font-bold">
                  {defaultRates.rates.rd.toFixed(2)}%
                </td>
                <td className="py-3 px-4 tabular-nums text-semantic-gain">
                  +{defaultRates.seniorCitizenBonus.toFixed(2)}%
                </td>
                <td className="py-3 px-4 text-xs text-muted">Illustrative average bank rate</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-sip">Mutual Fund SIP</td>
                <td className="py-3 px-4 tabular-nums font-bold">
                  {defaultRates.rates.sip.toFixed(2)}%
                </td>
                <td className="py-3 px-4 text-muted">—</td>
                <td className="py-3 px-4 text-xs text-muted">
                  Illustrative long-term equity assumption
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-lumpsum">Equity Lumpsum</td>
                <td className="py-3 px-4 tabular-nums font-bold">
                  {defaultRates.rates.lumpsum.toFixed(2)}%
                </td>
                <td className="py-3 px-4 text-muted">—</td>
                <td className="py-3 px-4 text-xs text-muted">Illustrative market expectation</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-instrument-ppf">
                  Public Provident Fund (PPF)
                </td>
                <td className="py-3 px-4 tabular-nums font-bold text-semantic-gain">
                  {defaultRates.rates.ppf.toFixed(2)}%
                </td>
                <td className="py-3 px-4 text-muted">—</td>
                <td className="py-3 px-4 text-xs font-semibold text-semantic-gain">
                  Government Notified Rate
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-3 rounded-control bg-page border border-border text-xs text-muted flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>{defaultRates.rateNotes}</span>
        </div>
      </div>

      {/* Tax Slabs Versioned Timeline */}
      <div className="rounded-card border border-border bg-card p-6 space-y-4">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-primary dark:text-indigo-400" />
          <h3 className="text-base font-bold text-body">Versioned Capital Gains & Cess Timeline</h3>
        </div>

        <div className="space-y-3">
          {taxVersions.map((tv) => (
            <div
              key={tv.versionId}
              className="p-4 rounded-control border border-border bg-page space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-body text-sm">{tv.description}</span>
                <span className="text-xs px-2 py-0.5 rounded-pill bg-card border border-border text-muted">
                  Effective From: <strong className="text-body">{tv.effectiveFrom}</strong>
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                <div>
                  <span className="text-muted block">Equity LTCG Rate:</span>
                  <span className="font-bold text-body tabular-nums">
                    {(tv.equityLtcgRate * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-muted block">LTCG Exemption:</span>
                  <span className="font-bold text-body tabular-nums">
                    ₹{(tv.equityLtcgExemptionLimit / 1000).toFixed(0)}k / year
                  </span>
                </div>
                <div>
                  <span className="text-muted block">Equity STCG Rate:</span>
                  <span className="font-bold text-body tabular-nums">
                    {(tv.equityStcgRate * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-muted block">Health & Edu Cess:</span>
                  <span className="font-bold text-body tabular-nums">
                    {(tv.cessRate * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
