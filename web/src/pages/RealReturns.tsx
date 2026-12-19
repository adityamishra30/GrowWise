import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, TrendingDown, ArrowRight, Lightbulb, Sliders } from "lucide-react";
import { fd, getDefaultRates, getTaxRules, formatINR, formatCompactINR } from "@growwise/engine";
import { loadUserPreferences } from "../lib/preferences";
import {
  AmountField,
  Badge,
  Card,
  CardHeader,
  Disclosure,
  FaqAccordion,
  PageHeader,
  RateField,
  SliderField,
  StatCard,
  StatGrid,
  TaxSlabField,
} from "../components/ui";

const FAQS = [
  {
    q: "Why is the real return lower than the advertised rate?",
    a: "An advertised deposit rate is a pre-tax, pre-inflation number. Interest on a fixed deposit is taxed at your marginal slab plus health and education cess every year, and the rupees you finally receive buy less than the rupees you deposited. Subtracting both leaves the real return.",
  },
  {
    q: "How is interest compounded here?",
    a: "Quarterly, following the Reserve Bank of India (RBI) directions on interest rates on deposits. Interest accrues monthly on the credited balance and is added to the principal at the end of every quarter, so later quarters earn interest on the earlier interest.",
  },
  {
    q: "When is tax deducted in this model?",
    a: "Annually on the interest accrued during that year, at your marginal slab plus cess. Deducting tax each year rather than once at maturity also removes the compounding that the paid-out tax would otherwise have earned, which is why the total tax impact exceeds a simple slab percentage of the headline interest.",
  },
  {
    q: "What does a negative real return mean?",
    a: "Your post-tax balance grows in rupee terms but buys fewer goods than the amount you started with. The nominal account statement rises while purchasing power falls.",
  },
];

export const RealReturns: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);
  const taxRules = useMemo(() => getTaxRules(), []);
  const cessPct = taxRules.cessRate * 100;

  const [principal, setPrincipal] = useState<number>(500000);
  const [nominalRate, setNominalRate] = useState<number>(defaults.rates.fd);
  const [taxSlab, setTaxSlab] = useState<number>(savedPrefs.taxSlab);
  const [inflation, setInflation] = useState<number>(savedPrefs.inflation);
  const [years, setYears] = useState<number>(5);

  // Use the shared engine rather than a local approximation, so this page and
  // the FD calculator report the same post-tax figures for the same inputs.
  const result = useMemo(
    () =>
      fd({
        initialLumpsum: principal,
        tenureMonths: Math.max(1, years) * 12,
        annualRate: nominalRate,
        investorTaxSlabRate: taxSlab,
        annualInflationRate: inflation,
      }),
    [principal, years, nominalRate, taxSlab, inflation]
  );

  const summary = result.summary;
  const headlineGain = summary.headlineValue - summary.totalInvested;
  const postTaxGain = summary.postTaxValue - summary.totalInvested;
  const realGain = summary.realValue - summary.totalInvested;
  const isRealPositive = realGain >= 0;

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Reality check engine"
        icon={TrendingUp}
        iconClassName="text-emerald-600 dark:text-emerald-400"
        title="Real returns deep dive"
        description="Strip away nominal illusions. See your true post-tax, inflation-adjusted wealth growth, calculated with the same engine as the FD calculator."
        action={
          <Link
            to={`/compare?lumpsum=${principal}&monthly=0&years=${years}&taxSlab=${taxSlab}&inflation=${inflation}`}
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Open master comparator</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <aside className="lg:col-span-5">
          <Card className="space-y-7 lg:sticky lg:top-24">
            <CardHeader
              title="Parameters"
              icon={Sliders}
              badge={<Badge>Quarterly compounding</Badge>}
            />

            <AmountField
              label="Investment amount"
              value={principal}
              onChange={setPrincipal}
              min={10000}
              max={5000000}
              step={25000}
              presets={[100000, 500000, 1000000, 2500000]}
            />

            <RateField
              label="Nominal gross rate"
              value={nominalRate}
              onChange={setNominalRate}
              min={3}
              max={18}
              step={0.1}
            />

            <SliderField
              label="Tenure"
              value={years}
              onChange={setYears}
              min={1}
              max={25}
              display={`${years} yr`}
            />

            <TaxSlabField value={taxSlab} onChange={setTaxSlab} label="Tax bracket" />

            <SliderField
              label="CPI inflation"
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

        {/* Output decomposition */}
        <section className="space-y-8 lg:col-span-7">
          <StatGrid>
            <StatCard
              label="1. Headline gain"
              value={formatINR(Math.round(headlineGain))}
              hint="What advertisements quote"
            />
            <StatCard
              label="2. Post-tax gain"
              value={formatINR(Math.round(postTaxGain))}
              hint={`-${formatCompactINR(summary.taxImpact)} tax friction`}
              hintClassName="text-amber-600 dark:text-amber-400"
            />
            <StatCard
              label="3. Real value (today's ₹)"
              value={formatINR(Math.round(summary.realValue))}
              hint={`Against ${formatCompactINR(summary.totalInvested)} invested`}
            />
            <StatCard
              emphasis
              label="4. Real wealth delta"
              value={formatINR(Math.round(realGain), { sign: true })}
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
                  <span>{(summary.realReturn * 100).toFixed(2)}% / yr real rate</span>
                </span>
              }
            />
          </StatGrid>

          <Card muted className="space-y-5">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-bold text-body">The Fisher equation in practice</h3>
            </div>

            <div className="space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                <strong className="text-body">Growth.</strong> Interest accrues monthly on the
                credited balance and is added to the principal every quarter, as RBI deposit
                directions require. Tax at your marginal slab plus {cessPct.toFixed(0)}% health and
                education cess is deducted on the interest accrued each year, so the rupees paid as
                tax stop compounding from that point.
              </p>
              <p>
                <strong className="text-body">Real return.</strong> Financial economics defines true
                purchasing power growth through the exact Fisher relationship, applied here to the
                post-tax internal rate of return:
                <code className="mt-1.5 block rounded border border-border bg-card p-2.5 font-mono text-xs text-body">
                  1 + r_real = (1 + post-tax XIRR) ÷ (1 + inflation)
                </code>
              </p>
              <p>
                When your post-tax return falls below the domestic CPI benchmark, your capital loses
                purchasing power even though the nominal account statement shows positive
                compounding.
              </p>
            </div>
          </Card>

          <Disclosure
            title="Figures behind the decomposition"
            description="The engine summary for the inputs above"
            openLabel="View figures"
            closeLabel="Hide figures"
          >
            <dl className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-muted">
                  Pre-tax maturity
                </dt>
                <dd className="font-bold tabular-nums text-body">
                  {formatINR(Math.round(summary.headlineValue))}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-muted">
                  Post-tax maturity
                </dt>
                <dd className="font-bold tabular-nums text-body">
                  {formatINR(Math.round(summary.postTaxValue))}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-muted">
                  Pre-tax annualised return
                </dt>
                <dd className="font-bold tabular-nums text-body">
                  {(summary.headlineXirr * 100).toFixed(2)}%
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-muted">
                  Post-tax annualised return
                </dt>
                <dd className="font-bold tabular-nums text-body">
                  {(summary.postTaxXirr * 100).toFixed(2)}%
                </dd>
              </div>
            </dl>
          </Disclosure>

          <FaqAccordion items={FAQS} title="Nominal versus real returns" />
        </section>
      </div>
    </div>
  );
};
