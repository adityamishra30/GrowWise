import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, TrendingDown, Sliders, ArrowRight } from "lucide-react";
import { lumpsum, getDefaultRates, formatINR, formatCompactINR } from "@growwise/engine";
import { loadUserPreferences } from "../../lib/preferences";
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
  RateField,
  ScheduleTable,
  SegmentedField,
  SliderField,
  StatCard,
  StatGrid,
  TaxSlabField,
} from "../../components/ui";

const PLAN_OPTIONS = [
  { value: "direct" as const, label: "Direct (0.5% TER)" },
  { value: "regular" as const, label: "Regular (1.5% TER)" },
];

const AMOUNT_PRESETS = [50000, 100000, 200000, 500000, 1000000];

const FAQS = [
  {
    q: "How does one-time lumpsum mutual fund compounding work?",
    a: "Unlike recurring monthly SIPs, an upfront lumpsum starts compounding its entire capital from Day 1. Point-to-point compound growth allows uninterrupted compounding across the full investment horizon.",
  },
  {
    q: "What is Section 112A equity LTCG taxation on lumpsum redemptions?",
    a: "When you redeem units held for more than 12 months, your capital gain (Redemption Value - Initial Purchase) is eligible for a statutory exemption of ₹1,25,000 per financial year. Gains above this threshold are taxed at 12.5% plus 4% cess.",
  },
  {
    q: "When is lumpsum preferable to SIP?",
    a: "Lumpsum investing is mathematically optimal when you have idle capital available and market valuations are reasonable or discounted. Over 10+ year horizons, lumpsum typically outgrows SIP because 100% of the funds compound for the entire duration.",
  },
];

export const LumpsumCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  const [deposit, setDeposit] = useState<number>(100000);
  const [rate, setRate] = useState<number>(defaults.rates.lumpsum);
  const [years, setYears] = useState<number>(10);
  const [planType, setPlanType] = useState<"direct" | "regular">("direct");
  const [taxSlab, setTaxSlab] = useState<number>(savedPrefs.taxSlab);
  const [inflation, setInflation] = useState<number>(savedPrefs.inflation);

  const expenseRatio =
    planType === "direct"
      ? defaults.expenseRatioDefaults.direct
      : defaults.expenseRatioDefaults.regular;

  const result = useMemo(() => {
    return lumpsum({
      initialLumpsum: deposit,
      monthlyDeposit: 0,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, years) * 12,
      annualRate: rate,
      expenseRatio,
      investorTaxSlabRate: taxSlab,
      annualInflationRate: inflation,
    });
  }, [deposit, years, rate, expenseRatio, taxSlab, inflation]);

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Donut chart breakdown - exact mutually exclusive partition of Headline Value
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const ltcgTax = Math.max(0, summary.taxImpact);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real capital preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real wealth gain", value: realGain, color: "#4F46E5" }] : []),
      ...(ltcgTax > 0 ? [{ name: "Sec 112A LTCG tax", value: ltcgTax, color: "#D97706" }] : []),
      ...(inflationLost > 0
        ? [{ name: "Inflation erosion", value: inflationLost, color: "#DC2626" }]
        : []),
    ];
  }, [summary]);

  // Year-by-year series
  const yearlySeries = useMemo(() => {
    const list = [];
    for (let y = 1; y <= years; y++) {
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
  }, [result.series, years]);

  // Compare CTA prefilled URL
  const compareUrl = `/compare?lumpsum=${deposit}&monthly=0&years=${years}&stepUp=0&taxSlab=${taxSlab}&inflation=${inflation}&rate_sip=${rate}`;

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Point-to-point wealth"
        icon={TrendingUp}
        iconClassName="text-instrument-lumpsum"
        title="Equity Lumpsum Calculator"
        description="Compound growth on one-time equity investments with Finance Act 2024 LTCG tax and CPI deflation."
        action={
          <Link
            to={compareUrl}
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Compare with Bank FD</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <aside className="lg:col-span-4">
          <Card className="space-y-7 lg:sticky lg:top-24">
            <CardHeader
              title="Lumpsum parameters"
              icon={Sliders}
              badge={<Badge>Compounding</Badge>}
            />

            <AmountField
              label="Initial lumpsum"
              value={deposit}
              onChange={setDeposit}
              min={10000}
              max={5000000}
              step={25000}
              presets={AMOUNT_PRESETS}
            />

            <RateField
              label="Expected return (% p.a.)"
              value={rate}
              onChange={setRate}
              min={6}
              max={24}
              step={0.5}
            />

            <SliderField
              label="Tenure"
              value={years}
              onChange={setYears}
              min={1}
              max={30}
              display={`${years} years`}
              displayClassName="text-instrument-lumpsum"
            />

            <SegmentedField
              label="Plan type"
              value={planType}
              options={PLAN_OPTIONS}
              onChange={setPlanType}
            />

            <TaxSlabField value={taxSlab} onChange={setTaxSlab} />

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
          </Card>
        </aside>

        {/* Results */}
        <section className="space-y-8 lg:col-span-8">
          <StatGrid>
            <StatCard
              label="Total invested"
              value={formatINR(Math.round(summary.totalInvested))}
              hint="One-time upfront"
            />
            <StatCard
              label="Pre-tax corpus"
              value={formatINR(Math.round(summary.headlineValue))}
              valueClassName="text-instrument-lumpsum"
              hint="Gross market growth"
            />
            <StatCard
              label="Post-tax (Sec 112A)"
              value={formatINR(Math.round(summary.postTaxValue))}
              hint={`-${formatCompactINR(summary.taxImpact)} LTCG tax`}
              hintClassName="text-amber-600 dark:text-amber-400"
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
                  <span>{(summary.realReturn * 100).toFixed(1)}%/yr real CAGR</span>
                </span>
              }
            />
          </StatGrid>

          <AssumptionsStrip
            rates={`Lumpsum ${rate.toFixed(1)}% gross (Illustrative)`}
            expenseRatioPct={expenseRatio}
            taxLabel="LTCG 12.5% > ₹1.25L / STCG 20% + 4% cess"
            inflationPct={inflation}
            asOf={defaults.asOf}
          />

          <Card className="space-y-6">
            <CardHeader
              title="Lumpsum wealth anatomy and tax/inflation erosion"
              description="Point-to-point compound wealth vs capital gains tax and CPI inflation"
              badge={
                <Badge>
                  {rate}% CAGR • {years} years
                </Badge>
              }
            />
            <DonutBreakdown
              data={pieData}
              centerLabel="Real return"
              centerValue={`${(summary.realReturn * 100).toFixed(1)}%`}
              centerValueClassName={
                isRealPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              }
            />
          </Card>

          <Disclosure
            title="Year-by-year lumpsum trajectory schedule"
            description="Cumulative appreciation, capital gains liability, and purchasing power"
            openLabel="View annual schedule"
            closeLabel="Hide schedule"
          >
            <ScheduleTable rows={yearlySeries} headlineClassName="text-instrument-lumpsum" />
          </Disclosure>

          <FaqAccordion items={FAQS} title="Frequently asked questions (equity lumpsum)" />

          <CtaBanner
            title="Compare this lumpsum against a bank FD"
            description={`See the exact gap in real purchasing power over ${years} years.`}
            to={compareUrl}
            actionLabel="Open in Master Comparator"
          />
        </section>
      </div>
    </div>
  );
};
