import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Sliders,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import {
  fd,
  getDefaultRates,
  getBankCategories,
  formatINR,
  formatCompactINR,
} from "@growwise/engine";
import type { PayoutMode } from "@growwise/engine";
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
  ToggleField,
} from "../../components/ui";

const PAYOUT_OPTIONS = [
  { value: "cumulative" as const, label: "Cumulative" },
  { value: "monthly_payout" as const, label: "Monthly" },
  { value: "quarterly_payout" as const, label: "Quarterly" },
];

const FAQS = [
  {
    q: "How does quarterly compounding work for Bank FDs in India?",
    a: "As per Reserve Bank of India (RBI) directives, domestic commercial banks compound fixed deposit interest on a quarterly basis. Every 3 months, accrued interest is credited to your principal balance, after which interest compounds on the higher accumulated balance.",
  },
  {
    q: "What is TDS under Section 194A and how is it deducted?",
    a: "Banks deduct TDS at 10% (provided PAN is registered) if total interest across all branches exceeds ₹40,000 per financial year (₹50,000 for senior citizens). However, TDS is merely an interim withholding: your final tax liability depends on your actual marginal income tax slab plus 4% Health & Education cess.",
  },
  {
    q: "Are Bank FDs insured by the Government of India?",
    a: "Deposits across all scheduled commercial banks and small finance banks are insured up to ₹5,00,000 per depositor per bank (covering principal and interest together) by the DICGC (Deposit Insurance and Credit Guarantee Corporation), an RBI subsidiary.",
  },
  {
    q: "Cumulative vs non-cumulative payout: which is better?",
    a: "Cumulative FDs reinvest interest until maturity, maximising wealth via compounding. Non-cumulative payout options (monthly or quarterly interest payouts) suit retirees seeking regular cash flow, though overall compounding returns are lower because the payouts are not reinvested.",
  },
];

export const FdCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const bankCategories = useMemo(() => getBankCategories(), []);

  const savedPrefs = useMemo(() => loadUserPreferences(), []);
  const [deposit, setDeposit] = useState<number>(100000);
  const [years, setYears] = useState<number>(5);
  const [months, setMonths] = useState<number>(0);
  const [selectedBankId, setSelectedBankId] = useState<string>("private_bank");
  const [customRate, setCustomRate] = useState<number>(defaults.rates.fd);
  const [isSenior, setIsSenior] = useState<boolean>(savedPrefs.isSenior);
  const [payoutMode, setPayoutMode] = useState<PayoutMode>("cumulative");
  const [taxSlab, setTaxSlab] = useState<number>(savedPrefs.taxSlab);
  const [inflation, setInflation] = useState<number>(savedPrefs.inflation);

  const handleBankChange = (bankId: string) => {
    setSelectedBankId(bankId);
    const cat = bankCategories.find((b) => b.id === bankId);
    if (cat && cat.id !== "custom") {
      setCustomRate(cat.fdRate);
    }
  };

  const handleRateChange = (rate: number) => {
    setCustomRate(rate);
    setSelectedBankId("custom");
  };

  const effectiveRate = customRate + (isSenior ? defaults.seniorBonus : 0);
  const totalMonths = Math.max(1, years * 12 + months);

  const result = useMemo(
    () =>
      fd({
        initialLumpsum: deposit,
        monthlyDeposit: 0,
        tenureMonths: totalMonths,
        annualRate: customRate,
        isSeniorCitizen: isSenior,
        investorTaxSlabRate: taxSlab,
        annualInflationRate: inflation,
        payoutMode,
      }),
    [deposit, totalMonths, customRate, isSenior, taxSlab, inflation, payoutMode]
  );

  const summary = result.summary;
  const isRealPositive = summary.realProfit >= 0;

  // Mutually exclusive partition of the headline maturity value.
  const pieData = useMemo(() => {
    const netRealCapital = Math.min(summary.totalInvested, Math.max(0, summary.realValue));
    const realGain = Math.max(0, summary.realProfit);
    const taxLost = Math.max(0, summary.taxImpact);
    const inflationLost = Math.max(0, summary.postTaxValue - summary.realValue);

    return [
      { name: "Real capital preserved", value: netRealCapital, color: "#64748B" },
      ...(realGain > 0 ? [{ name: "Real profit gain", value: realGain, color: "#2563EB" }] : []),
      ...(taxLost > 0 ? [{ name: "Tax drag (slab)", value: taxLost, color: "#D97706" }] : []),
      ...(inflationLost > 0
        ? [{ name: "Inflation erosion", value: inflationLost, color: "#DC2626" }]
        : []),
    ];
  }, [summary]);

  const yearlySeries = useMemo(() => {
    const list = [];
    const totalY = Math.ceil(totalMonths / 12);
    for (let y = 1; y <= totalY; y++) {
      const mIdx = Math.min(y * 12, totalMonths);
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
  }, [result.series, totalMonths]);

  const compareUrl = `/compare?lumpsum=${deposit}&monthly=0&years=${Math.max(1, Math.round(totalMonths / 12))}&stepUp=0&taxSlab=${taxSlab}&inflation=${inflation}&senior=${isSenior}&rate_fd=${customRate}`;

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Safe & fixed income"
        icon={Building2}
        iconClassName="text-instrument-fd"
        title="Bank Fixed Deposit (FD) Calculator"
        description="RBI quarterly compounding with slab-based tax deduction and inflation erosion, so you see the real post-tax outcome rather than the headline rate."
        action={
          <Link
            to={compareUrl}
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Compare with SIP &amp; PPF</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <aside className="lg:col-span-4">
          <Card className="space-y-7 lg:sticky lg:top-24">
            <CardHeader
              title="Deposit parameters"
              icon={Sliders}
              badge={<Badge>Quarterly compounding</Badge>}
            />

            <div className="space-y-2.5">
              <span className="block text-sm font-semibold text-body">Benchmark bank category</span>
              <div className="grid grid-cols-2 gap-2">
                {bankCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={selectedBankId === cat.id}
                    onClick={() => handleBankChange(cat.id)}
                    className={`rounded-control border p-3 text-left transition-all ${
                      selectedBankId === cat.id
                        ? "border-primary bg-primary/5 dark:bg-primary-fg/10"
                        : "border-border bg-page hover:bg-card"
                    }`}
                  >
                    <span className="block truncate text-xs font-medium text-body">{cat.name}</span>
                    <span className="text-sm font-bold tabular-nums text-primary dark:text-indigo-400">
                      {cat.fdRate.toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <AmountField
              label="Deposit principal"
              value={deposit}
              onChange={setDeposit}
              min={10000}
              max={5000000}
              step={10000}
              presets={[100000, 200000, 500000, 1000000]}
            />

            <div className="grid grid-cols-2 gap-4">
              <SliderField
                label="Years"
                value={years}
                onChange={setYears}
                min={0}
                max={10}
                display={`${years} yr`}
              />
              <SliderField
                label="Months"
                value={months}
                onChange={setMonths}
                min={0}
                max={11}
                display={`${months} mo`}
              />
            </div>

            <RateField
              label="Annual interest rate"
              value={customRate}
              onChange={handleRateChange}
              min={3}
              max={12}
              step={0.05}
            />

            <ToggleField
              label="Senior citizen (60+)"
              description={`Adds ${defaults.seniorBonus}% to the headline rate`}
              checked={isSenior}
              onChange={setIsSenior}
              activeClassName="peer-checked:bg-instrument-fd"
            />

            <SegmentedField
              label="Payout mode"
              value={payoutMode}
              options={PAYOUT_OPTIONS}
              onChange={setPayoutMode}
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
              hint="Principal booked"
            />
            <StatCard
              label="Pre-tax maturity"
              value={formatINR(Math.round(summary.headlineValue))}
              valueClassName="text-instrument-fd"
              hint="Gross interest earned"
            />
            <StatCard
              label="After-tax maturity"
              value={formatINR(Math.round(summary.postTaxValue))}
              hint={`-${formatCompactINR(summary.taxImpact)} tax drag`}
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
                  <span>{(summary.realReturn * 100).toFixed(1)}% / yr real</span>
                </span>
              }
            />
          </StatGrid>

          <AssumptionsStrip
            rates={`FD ${effectiveRate.toFixed(2)}% (Illustrative${isSenior ? ", incl. senior bonus" : ""})`}
            taxLabel={`${(taxSlab * 100).toFixed(0)}% slab + 4% cess`}
            inflationPct={inflation}
            asOf={defaults.asOf}
          />

          <Card className="space-y-6">
            <CardHeader
              title="Where your FD rupee goes"
              description="How statutory tax and CPI inflation erode compounding interest"
              badge={
                <Badge>
                  {effectiveRate.toFixed(1)}% p.a. • {totalMonths} months
                </Badge>
              }
            />
            <DonutBreakdown
              data={pieData}
              centerLabel="Effective real"
              centerValue={`${(summary.realReturn * 100).toFixed(1)}%`}
              centerValueClassName={
                isRealPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              }
            />
          </Card>

          <Disclosure
            title="Year-by-year accrual schedule"
            description="Annual compounding, tax withholding and inflation-adjusted value"
            openLabel="View schedule"
            closeLabel="Hide schedule"
          >
            <ScheduleTable rows={yearlySeries} headlineClassName="text-instrument-fd" />
          </Disclosure>

          <Card muted className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-body">How this is calculated</h3>
            </div>

            <div className="space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                <strong className="text-body">Compounding.</strong> Fixed deposits compound
                quarterly under RBI rules:
                <code className="mt-1.5 block rounded border border-border bg-card p-2.5 font-mono text-xs text-body">
                  A = P × [ 1 + (r / 4) ]^(4 × t)
                </code>
              </p>
              <p>
                <strong className="text-body">Taxation (Section 194A).</strong> Interest is income
                from other sources, taxed at your marginal slab plus 4% cess. TDS of 10% applies on
                annual interest above ₹40,000, or ₹50,000 for senior citizens.
              </p>
              <p>
                <strong className="text-body">Real purchasing power.</strong> The post-tax maturity
                value is discounted by geometric inflation:
                <code className="mt-1.5 block rounded border border-border bg-card p-2.5 font-mono text-xs text-body">
                  Real value = Post-tax maturity ÷ (1 + inflation)^years
                </code>
              </p>
            </div>
          </Card>

          <FaqAccordion items={FAQS} title="Fixed deposits and TDS" />

          <CtaBanner
            title="Compare this FD with SIP and PPF"
            description="See how much purchasing power you gain or lose by choosing a bank FD over equity mutual funds."
            to={compareUrl}
            actionLabel="Open comparator"
          />
        </section>
      </div>
    </div>
  );
};
