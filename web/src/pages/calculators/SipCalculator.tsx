import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { loadUserPreferences } from "../../lib/preferences";
import {
  LineChart,
  Sliders,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { sip, getDefaultRates, formatINR, formatCompactINR } from "@growwise/engine";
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
  SliderField,
  StatCard,
  StatGrid,
  TaxSlabField,
  ToggleField,
} from "../../components/ui";

const MONTHLY_PRESETS = [2500, 5000, 10000, 25000, 50000];

const FAQS = [
  {
    q: "What are the new equity LTCG and STCG tax rules under Finance Act 2024?",
    a: "Effective 23 July 2024, Long-Term Capital Gains (LTCG) on listed equity mutual funds held for more than 12 months are taxed at 12.5% (increased from 10%) on gains exceeding the higher statutory threshold of ₹1,25,000 per financial year. Short-Term Capital Gains (STCG) on units held for 12 months or less are taxed at 20% plus 4% cess.",
  },
  {
    q: "How does the annual step-up feature accelerate wealth accumulation?",
    a: "An annual step-up (e.g., 10%) automatically increases your monthly SIP contribution every 12 months to align with career salary increments. Compounding on stepped-up contributions produces an exponentially larger terminal corpus than a flat fixed SIP.",
  },
  {
    q: "Direct plan vs regular plan: how much difference does 1% expense ratio make?",
    a: "A 1.0% difference in expense ratio between Regular and Direct mutual fund plans compounds silently over 15 to 20 years, often stripping away 15% to 22% of your entire final corpus in distributor commissions.",
  },
  {
    q: "Are mutual fund returns guaranteed?",
    a: "No. Mutual funds are market-linked instruments and do not offer guaranteed returns. 12% is an editable illustrative benchmark representing long-term Indian equity indices (Nifty 50 / BSE Sensex).",
  },
];

export const SipCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  const [monthly, setMonthly] = useState<number>(10000);
  const [rate, setRate] = useState<number>(defaults.rates.sip);
  const [years, setYears] = useState<number>(10);
  const [stepUp, setStepUp] = useState<number>(10);
  const [planType, setPlanType] = useState<"direct" | "regular">("direct");
  const [taxSlab, setTaxSlab] = useState<number>(savedPrefs.taxSlab);
  const [inflation, setInflation] = useState<number>(savedPrefs.inflation);

  const expenseRatio =
    planType === "direct"
      ? defaults.expenseRatioDefaults.direct
      : defaults.expenseRatioDefaults.regular;

  const result = useMemo(() => {
    return sip({
      initialLumpsum: 0,
      monthlyDeposit: monthly,
      // Clearing the years field yields 0, which the engine rejects.
      tenureMonths: Math.max(1, years) * 12,
      annualRate: rate,
      stepUpPercentage: stepUp,
      expenseRatio,
      investorTaxSlabRate: taxSlab,
      annualInflationRate: inflation,
    });
  }, [monthly, years, rate, stepUp, expenseRatio, taxSlab, inflation]);

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Donut chart breakdown - exact mutually exclusive partition of Headline Value
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const ltcgTax = Math.max(0, summary.taxImpact);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real Capital Preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real Wealth Gain", value: realGain, color: "#16A34A" }] : []),
      ...(ltcgTax > 0 ? [{ name: "Sec 112A LTCG Tax", value: ltcgTax, color: "#D97706" }] : []),
      ...(inflationLost > 0
        ? [{ name: "Inflation Erosion", value: inflationLost, color: "#DC2626" }]
        : []),
    ];
  }, [summary]);

  // Year-by-year subsampled series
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
  const compareUrl = `/compare?lumpsum=0&monthly=${monthly}&years=${years}&stepUp=${stepUp}&taxSlab=${taxSlab}&inflation=${inflation}&rate_sip=${rate}`;

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Market-linked wealth"
        icon={LineChart}
        iconClassName="text-instrument-sip"
        title="Mutual Fund SIP Calculator"
        description="Disciplined monthly equity investing with step-up compounding and Finance Act 2024 Sec 112A LTCG tax."
        action={
          <Link
            to={compareUrl}
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Compare with FD &amp; PPF</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <aside className="lg:col-span-4">
          <Card className="space-y-7 lg:sticky lg:top-24">
            <CardHeader
              title="SIP parameters"
              icon={Sliders}
              badge={
                <Badge className="border-instrument-sip/20 bg-instrument-sip/10 text-instrument-sip">
                  Sec 112A LTCG
                </Badge>
              }
            />

            <AmountField
              label="Monthly contribution"
              value={monthly}
              onChange={setMonthly}
              min={500}
              max={150000}
              step={1000}
              presets={MONTHLY_PRESETS}
            />

            <div className="space-y-2">
              <RateField
                label="Expected return (% p.a.)"
                value={rate}
                onChange={setRate}
                min={6}
                max={24}
                step={0.5}
              />
              <p className="text-xs text-muted">
                8% conservative • 12% Nifty index • 15% aggressive
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <SliderField
                label="Tenure"
                value={years}
                onChange={setYears}
                min={1}
                max={30}
                display={`${years} yrs`}
              />
              <SliderField
                label="Annual step-up"
                value={stepUp}
                onChange={setStepUp}
                min={0}
                max={20}
                step={1}
                display={`${stepUp}%`}
                displayClassName="text-instrument-sip"
              />
            </div>

            <ToggleField
              label="Direct plan"
              description={`TER ${expenseRatio}% (regular plans charge ${defaults.expenseRatioDefaults.regular}%)`}
              checked={planType === "direct"}
              onChange={(checked) => setPlanType(checked ? "direct" : "regular")}
              activeClassName="peer-checked:bg-instrument-sip"
            />

            <div className="space-y-2.5">
              <span className="block text-sm font-semibold text-body">
                Reality check (tax &amp; inflation)
              </span>

              <TaxSlabField value={taxSlab} onChange={setTaxSlab} />

              <p className="text-xs text-muted">
                Note: Equity long-term gains are taxed at 12.5% beyond the ₹1.25L exemption,
                regardless of income slab.
              </p>
            </div>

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
              hint={`${years * 12} monthly installments`}
            />
            <StatCard
              label="Pre-tax corpus"
              value={formatINR(Math.round(summary.headlineValue))}
              valueClassName="text-instrument-sip"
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
                  <span>{(summary.realReturn * 100).toFixed(1)}%/yr real XIRR</span>
                </span>
              }
            />
          </StatGrid>

          <AssumptionsStrip
            rates={`SIP ${rate.toFixed(1)}% gross (Illustrative)`}
            expenseRatioPct={expenseRatio}
            taxLabel="LTCG 12.5% > ₹1.25L / STCG 20% + 4% cess"
            inflationPct={inflation}
            stepUpPct={stepUp}
            asOf={defaults.asOf}
          />

          <Card className="space-y-6">
            <CardHeader
              title="Corpus composition & friction breakdown"
              description="Net capital gains vs Finance Act 2024 LTCG tax and CPI deflation"
              badge={
                <Badge>
                  {rate}% CAGR • {stepUp}% step-up
                </Badge>
              }
            />
            <DonutBreakdown
              data={pieData}
              centerLabel="Real XIRR"
              centerValue={`${(summary.realReturn * 100).toFixed(1)}%`}
              centerValueClassName={
                isRealPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              }
            />
          </Card>

          <Disclosure
            title="Year-by-year growth trajectory & tax impact"
            description="Annual investment increments, market appreciation, and inflation discounting"
            openLabel="View annual schedule"
            closeLabel="Hide schedule"
          >
            <ScheduleTable rows={yearlySeries} headlineClassName="text-instrument-sip" />
          </Disclosure>

          <Card muted className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-body">
                How GrowWise calculates equity SIP wealth
              </h3>
            </div>

            <div className="space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                <strong className="text-body">Lot-based unit tracking.</strong> Every monthly
                installment is modelled as a discrete lot. Compounding is computed at monthly
                intervals with the net CAGR rate adjusted for scheme expense ratios (TER):
                <code className="mt-1.5 block rounded border border-border bg-card p-2.5 font-mono text-xs text-body">
                  Effective monthly rate = [ (1 + Rate - TER)^(1/12) ] - 1
                </code>
              </p>
              <p>
                <strong className="text-body">Section 112A statutory taxation.</strong> Units held
                over 12 months qualify for Long-Term Capital Gains. The statutory annual exemption
                of ₹1,25,000 is applied, and excess gains are taxed at 12.5% plus 4% cess. Units
                held &le; 12 months are taxed under Section 111A at 20% flat.
              </p>
              <p>
                <strong className="text-body">Real purchasing power.</strong> Real return is
                determined via the Fisher equation:
                <code className="mt-1.5 block rounded border border-border bg-card p-2.5 font-mono text-xs text-body">
                  Real return = [ (1 + Post-tax XIRR) / (1 + Inflation) ] - 1
                </code>
              </p>
            </div>
          </Card>

          <FaqAccordion items={FAQS} title="Mutual fund SIPs and LTCG tax" />

          <CtaBanner
            title="Compare this SIP against Bank FD and PPF"
            description="Visualise how much higher your purchasing power is compared to safe debt options."
            to={compareUrl}
            actionLabel="Open master comparator"
          />
        </section>
      </div>
    </div>
  );
};
