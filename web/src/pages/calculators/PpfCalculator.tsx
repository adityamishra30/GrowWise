import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { loadUserPreferences } from "../../lib/preferences";
import {
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Sliders,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { ppf, getDefaultRates, formatINR, formatCompactINR } from "@growwise/engine";
import { DonutBreakdown } from "../../components/charts/DonutBreakdown";
import {
  AmountField,
  AssumptionsStrip,
  Badge,
  Card,
  CardHeader,
  CtaBanner,
  Disclosure,
  FaqAccordion,
  PageHeader,
  ScheduleTable,
  SliderField,
  StatCard,
  StatGrid,
} from "../../components/ui";

const DEPOSIT_PRESETS = [25000, 50000, 100000, 150000];

const TENURE_MARKERS = ["15y (statutory)", "20y (+1 block)", "25y (+2 blocks)", "30y"];

const FAQS = [
  {
    q: "What does EEE (Exempt-Exempt-Exempt) tax status mean for PPF?",
    a: "PPF holds the highest statutory tax protection in India: (1) Investments up to ₹1,50,000/yr are tax-deductible under Section 80C, (2) Accrued interest is 100% tax-exempt every year, and (3) Maturity proceeds are completely exempt from income tax.",
  },
  {
    q: "Can I deposit more than ₹1,50,000 per financial year in PPF?",
    a: "No. The Public Provident Fund Scheme, 2019 sets a strict statutory cap of ₹1,50,000 per financial year across all PPF accounts held by an individual (including accounts opened on behalf of minors). Any excess deposit is rejected and will not earn interest.",
  },
  {
    q: "Can I extend my PPF account after the mandatory 15-year lock-in?",
    a: "Yes. After completing 15 years, you can extend your PPF account in blocks of 5 years indefinitely, either with continued fresh contributions or simply retaining the accumulated balance to compound tax-free.",
  },
  {
    q: "How does the annual PPF interest cycle operate?",
    a: "PPF interest is calculated monthly on the lowest balance between the 5th and the end of each calendar month, but is credited to the account once a year on March 31st.",
  },
];

export const PpfCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  const [annualDeposit, setAnnualDeposit] = useState<number>(150000);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [inflation, setInflation] = useState<number>(savedPrefs.inflation);

  // PPF deposit is capped at ₹1,50,000 / year
  const isCapped = annualDeposit > 150000;
  const effectiveAnnualDeposit = Math.min(annualDeposit, 150000);
  const monthlyEquivalent = effectiveAnnualDeposit / 12;

  const result = useMemo(() => {
    return ppf({
      initialLumpsum: 0,
      monthlyDeposit: monthlyEquivalent,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, tenureYears) * 12,
      annualRate: defaults.rates.ppf,
      annualInflationRate: inflation,
    });
  }, [monthlyEquivalent, tenureYears, defaults.rates.ppf, inflation]);

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Donut chart breakdown - exact mutually exclusive partition of Headline Value
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real capital preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real wealth gain", value: realGain, color: "#7C3AED" }] : []),
      ...(inflationLost > 0
        ? [{ name: "Inflation erosion", value: inflationLost, color: "#DC2626" }]
        : []),
    ];
  }, [summary]);

  // Year-by-year subsampled series
  const yearlySeries = useMemo(() => {
    const list = [];
    for (let y = 1; y <= tenureYears; y++) {
      const mIdx = y * 12;
      const pt = result.series[mIdx];
      if (pt) {
        list.push({
          year: y,
          invested: pt.invested,
          headline: pt.headlineValue,
          postTax: pt.postTaxValue,
          real: pt.realValue,
          taxPaid: pt.headlineValue - pt.postTaxValue,
        });
      }
    }
    return list;
  }, [result.series, tenureYears]);

  // Compare CTA prefilled URL
  const compareUrl = `/compare?lumpsum=0&monthly=${monthlyEquivalent}&years=${tenureYears}&stepUp=0&inflation=${inflation}`;

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Sovereign guaranteed"
        icon={ShieldCheck}
        iconClassName="text-instrument-ppf"
        title="Public Provident Fund (PPF) Calculator"
        description="15-year sovereign lock-in, annual compounding, and 100% tax-free EEE status with a ₹1.5L statutory ceiling."
        action={
          <Link
            to={compareUrl}
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Compare with SIP &amp; FD</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <aside className="lg:col-span-4">
          <Card className="space-y-7 lg:sticky lg:top-24">
            <CardHeader
              title="PPF parameters"
              icon={Sliders}
              badge={
                <Badge className="border-purple-500/20 bg-purple-500/10 text-instrument-ppf">
                  EEE tax-free
                </Badge>
              }
            />

            <div className="space-y-2.5">
              <AmountField
                label="Annual deposit (₹/yr)"
                value={annualDeposit}
                onChange={setAnnualDeposit}
                min={500}
                max={250000}
                step={5000}
                presets={DEPOSIT_PRESETS}
              />

              {isCapped && (
                <div className="flex items-start gap-1.5 rounded border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs leading-snug text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    PPF statutory cap is ₹1,50,000 per financial year. Excess{" "}
                    {formatCompactINR(annualDeposit - 150000)} is rejected and does not accrue
                    interest.
                  </span>
                </div>
              )}
            </div>

            {/* Notified rate is fixed by the Ministry of Finance, so it is read-only. */}
            <div className="space-y-1.5">
              <span className="block text-sm font-semibold text-body">Govt notified rate</span>
              <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-page p-2.5">
                <span className="text-xs font-bold tabular-nums text-purple-700 dark:text-purple-300">
                  {defaults.rates.ppf}% p.a. (yearly compounding)
                </span>
                <Badge className="border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  Gazette notified
                </Badge>
              </div>
              <p className="text-xs leading-tight text-muted">
                Notified by the Ministry of Finance for the Oct-Dec 2026 quarter.
              </p>
            </div>

            <div className="space-y-2">
              <SliderField
                label="Tenure"
                value={tenureYears}
                onChange={setTenureYears}
                min={15}
                max={30}
                step={5}
                display={`${tenureYears} years (${tenureYears * 12} months)`}
                displayClassName="text-instrument-ppf"
                accentClassName="accent-instrument-ppf"
              />
              <div className="flex justify-between text-xs text-muted">
                {TENURE_MARKERS.map((marker) => (
                  <span key={marker}>{marker}</span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <SliderField
                label="Expected inflation (CPI)"
                value={inflation}
                onChange={setInflation}
                min={0}
                max={12}
                step={0.5}
                display={`${inflation.toFixed(1)}% / yr`}
                displayClassName="text-red-600 dark:text-red-400"
                accentClassName="accent-red-600"
              />
              <p className="text-xs text-muted">
                PPF interest is 100% tax-free, so inflation is the only eroding factor on your
                sovereign corpus.
              </p>
            </div>
          </Card>
        </aside>

        {/* Results */}
        <section className="space-y-8 lg:col-span-8">
          <StatGrid>
            <StatCard
              label="Total deposited"
              value={formatINR(Math.round(summary.totalInvested))}
              hint={`${tenureYears} annual tranches`}
            />
            <StatCard
              label="Tax-free maturity"
              value={formatINR(Math.round(summary.headlineValue))}
              valueClassName="text-instrument-ppf"
              hint="₹0 tax deducted (EEE)"
              hintClassName="text-emerald-600 dark:text-emerald-400"
            />
            <StatCard
              label="Tax drag saved"
              value={formatCompactINR(Math.round(summary.headlineProfit * 0.312))}
              valueClassName="text-emerald-600 dark:text-emerald-400"
              hint="vs 30% tax slab"
            />
            <StatCard
              emphasis
              label="Real value (today's ₹)"
              value={formatINR(Math.round(summary.realValue))}
              valueClassName={
                isRealPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              }
              hint={
                <span
                  className={`flex items-center gap-1 ${
                    isRealPositive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {isRealPositive ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  <span>{(summary.realReturn * 100).toFixed(1)}% / yr real</span>
                </span>
              }
            />
          </StatGrid>

          <AssumptionsStrip
            rates={`PPF ${defaults.rates.ppf.toFixed(1)}% (Notified)`}
            taxLabel="Tax-free (EEE)"
            inflationPct={inflation}
            asOf={defaults.asOf}
          />

          <Card className="space-y-6">
            <CardHeader
              title="Sovereign corpus composition and inflation deflation"
              description="Pure sovereign compounding without any tax drag friction"
              badge={
                <Badge className="border-purple-500/20 bg-purple-500/10 text-purple-700 dark:text-purple-300">
                  100% tax-free
                </Badge>
              }
            />
            <DonutBreakdown
              data={pieData}
              centerLabel="Real rate"
              centerValue={`${(summary.realReturn * 100).toFixed(1)}%`}
              centerValueClassName={
                isRealPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              }
            />
          </Card>

          <Disclosure
            title="Year-by-year PPF growth and real wealth schedule"
            description="Inspect annual deposit balances, sovereign interest accruals, and CPI purchasing power"
            openLabel="View annual schedule"
            closeLabel="Hide schedule"
          >
            <ScheduleTable rows={yearlySeries} headlineClassName="text-instrument-ppf" />
          </Disclosure>

          <FaqAccordion items={FAQS} title="Frequently asked questions (Public Provident Fund)" />

          <CtaBanner
            title="Compare PPF with equity SIP and bank FD"
            description="Evaluate whether 100% tax-free safety beats long-term equity market compounding."
            to={compareUrl}
            actionLabel="Open in master comparator"
          />
        </section>
      </div>
    </div>
  );
};
