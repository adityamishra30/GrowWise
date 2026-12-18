import React from "react";
import { Activity, Clock, ShieldCheck, AlertCircle } from "lucide-react";
import type { DefaultRatesConfig } from "@growwise/engine";
import { getDefaultRates, getAllTaxRuleVersions } from "@growwise/engine";
import { Badge, Card, CardHeader, PageHeader, StatCard, StatGrid } from "../components/ui";

interface RateRow {
  key: keyof DefaultRatesConfig["rates"];
  label: string;
  labelClassName: string;
  /** Instruments eligible for the senior citizen bonus */
  seniorBonus: boolean;
  rateClassName: string;
  nature: string;
  natureClassName: string;
}

const RATE_ROWS: RateRow[] = [
  {
    key: "fd",
    label: "Bank Fixed Deposit (FD)",
    labelClassName: "text-instrument-fd",
    seniorBonus: true,
    rateClassName: "text-body",
    nature: "Illustrative average top bank rate",
    natureClassName: "text-muted",
  },
  {
    key: "rd",
    label: "Recurring Deposit (RD)",
    labelClassName: "text-instrument-rd",
    seniorBonus: true,
    rateClassName: "text-body",
    nature: "Illustrative average bank rate",
    natureClassName: "text-muted",
  },
  {
    key: "sip",
    label: "Mutual Fund SIP",
    labelClassName: "text-instrument-sip",
    seniorBonus: false,
    rateClassName: "text-body",
    nature: "Illustrative long-term equity assumption",
    natureClassName: "text-muted",
  },
  {
    key: "lumpsum",
    label: "Equity Lumpsum",
    labelClassName: "text-instrument-lumpsum",
    seniorBonus: false,
    rateClassName: "text-body",
    nature: "Illustrative market expectation",
    natureClassName: "text-muted",
  },
  {
    key: "ppf",
    label: "Public Provident Fund (PPF)",
    labelClassName: "text-instrument-ppf",
    seniorBonus: false,
    rateClassName: "text-semantic-gain",
    nature: "Government notified rate",
    natureClassName: "font-semibold text-semantic-gain",
  },
];

export const Rates: React.FC = () => {
  const defaultRates = getDefaultRates();
  const taxVersions = getAllTaxRuleVersions();

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Market and sovereign benchmarks"
        icon={Activity}
        title="Live rates and tax regimes"
        description="Reference return assumptions and statutory tax parameters used across GrowWise calculation engines."
      />

      <Card className="space-y-6">
        <CardHeader
          title="Illustrative and notified rates"
          description="Configured in engine/src/config/default-rates.json"
          badge={
            <Badge>
              <Clock className="mr-1.5 h-3.5 w-3.5 text-primary dark:text-indigo-400" />
              <span>
                As of: <strong className="font-semibold text-body">{defaultRates.asOf}</strong>
              </span>
            </Badge>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted">
                <th className="px-4 py-3">Instrument</th>
                <th className="px-4 py-3">Baseline rate (% p.a.)</th>
                <th className="px-4 py-3">Senior citizen bonus</th>
                <th className="px-4 py-3">Nature</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body">
              {RATE_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className={`px-4 py-3 font-semibold ${row.labelClassName}`}>{row.label}</td>
                  <td className={`px-4 py-3 font-bold tabular-nums ${row.rateClassName}`}>
                    {defaultRates.rates[row.key].toFixed(2)}%
                  </td>
                  <td className="px-4 py-3 tabular-nums text-semantic-gain">
                    {row.seniorBonus ? (
                      `+${defaultRates.seniorBonus.toFixed(2)}%`
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className={`px-4 py-3 text-xs ${row.natureClassName}`}>{row.nature}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-2 rounded-control border border-border bg-page p-3 text-xs text-muted">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>{defaultRates.rateNotes}</span>
        </div>
      </Card>

      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary dark:text-indigo-400" />
          <h2 className="text-base font-bold text-body">
            Versioned capital gains and cess timeline
          </h2>
        </div>

        {taxVersions.map((tv) => (
          <Card key={tv.versionId} muted className="space-y-6">
            <CardHeader
              title={tv.description}
              badge={
                <Badge>
                  Effective from: <strong className="ml-1 text-body">{tv.effectiveFrom}</strong>
                </Badge>
              }
            />

            <StatGrid>
              <StatCard
                label="Equity LTCG rate"
                value={`${(tv.equityLtcgRate * 100).toFixed(1)}%`}
              />
              <StatCard
                label="LTCG exemption"
                value={`₹${(tv.equityLtcgExemptionLimit / 1000).toFixed(0)}k / year`}
              />
              <StatCard
                label="Equity STCG rate"
                value={`${(tv.equityStcgRate * 100).toFixed(1)}%`}
              />
              <StatCard
                label="Health and education cess"
                value={`${(tv.cessRate * 100).toFixed(1)}%`}
              />
            </StatGrid>
          </Card>
        ))}
      </section>
    </div>
  );
};
