import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Coins, Sliders, TrendingUp, TrendingDown, ArrowRight, ShieldCheck } from "lucide-react";
import {
  rd,
  getDefaultRates,
  getBankCategories,
  formatINR,
  formatCompactINR,
} from "@growwise/engine";
import { DonutBreakdown } from "../../components/charts/DonutBreakdown";
import { loadUserPreferences } from "../../lib/preferences";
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

const MONTHLY_PRESETS = [1000, 2500, 5000, 10000, 25000];

const FAQS = [
  {
    q: "How does RBI calculate Recurring Deposit interest?",
    a: "Under RBI guidelines, Bank Recurring Deposits use the quarterly compounding matrix. The first installment earns interest for N months, the second for N-1 months, and so on. Accrued interest is added to the balance at the end of each calendar quarter.",
  },
  {
    q: "Is TDS deducted on Bank Recurring Deposits?",
    a: "Yes. TDS is applicable on RD interest under Section 194A at 10% if the total cumulative interest earned across all RD and FD accounts in the bank exceeds ₹40,000 in a financial year (₹50,000 for senior citizens).",
  },
  {
    q: "Can I miss a monthly RD installment without penalty?",
    a: "Banks typically levy a minor penal fee (usually ₹1 to ₹2 per ₹100 of installment per month of delay) for delayed or skipped payments. Recurring defaults may result in premature closure of the account.",
  },
  {
    q: "RD vs SIP: which is better for monthly savings?",
    a: "RD offers capital safety (backed by DICGC insurance up to ₹5L per depositor per bank) and fixed returns. In higher tax brackets, post-tax RD returns can fall below inflation. Equity SIP carries market volatility; over long periods, equity has historically beaten inflation, with large year-to-year swings, and is not guaranteed to.",
  },
];

export const RdCalculator: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const bankCategories = useMemo(() => getBankCategories(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  const [monthly, setMonthly] = useState<number>(5000);
  const [years, setYears] = useState<number>(5);
  const [months, setMonths] = useState<number>(0);
  const [selectedBankId, setSelectedBankId] = useState<string>("private_bank");
  const [customRate, setCustomRate] = useState<number>(defaults.rates.rd);
  const [isSenior, setIsSenior] = useState<boolean>(savedPrefs.isSenior);
  const [taxSlab, setTaxSlab] = useState<number>(savedPrefs.taxSlab);
  const [inflation, setInflation] = useState<number>(savedPrefs.inflation);

  const handleBankChange = (bankId: string) => {
    setSelectedBankId(bankId);
    const cat = bankCategories.find((b) => b.id === bankId);
    if (cat && cat.id !== "custom") {
      setCustomRate(cat.rdRate);
    }
  };

  const handleRateChange = (rate: number) => {
    setCustomRate(rate);
    setSelectedBankId("custom");
  };

  const effectiveRate = customRate + (isSenior ? defaults.seniorBonus : 0);
  const totalMonths = Math.max(6, years * 12 + months);

  // Engine receives the base rate; it adds seniorBonus when isSeniorCitizen is true.
  const result = useMemo(
    () =>
      rd({
        initialLumpsum: 0,
        monthlyDeposit: monthly,
        tenureMonths: totalMonths,
        annualRate: customRate,
        isSeniorCitizen: isSenior,
        investorTaxSlabRate: taxSlab,
        annualInflationRate: inflation,
      }),
    [monthly, totalMonths, customRate, isSenior, taxSlab, inflation]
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
      ...(realGain > 0 ? [{ name: "Real profit gain", value: realGain, color: "#0D9488" }] : []),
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

  const compareUrl = `/compare?lumpsum=0&monthly=${monthly}&years=${Math.max(1, Math.round(totalMonths / 12))}&stepUp=0&taxSlab=${taxSlab}&inflation=${inflation}&senior=${isSenior}&rate_rd=${customRate}`;

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Guaranteed savings"
        icon={Coins}
        iconClassName="text-instrument-rd"
        title="Recurring Deposit (RD) Calculator"
        description="Quarterly compounding on monthly recurring deposits with slab-based TDS and inflation erosion, so you see the real post-tax outcome rather than the headline rate."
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
              title="RD parameters"
              icon={Sliders}
              badge={<Badge>Quarterly credit</Badge>}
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
                      {cat.rdRate.toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <AmountField
              label="Monthly installment"
              value={monthly}
              onChange={setMonthly}
              min={500}
              max={100000}
              step={500}
              presets={MONTHLY_PRESETS}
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
              activeClassName="peer-checked:bg-instrument-rd"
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
              hint={`${totalMonths} monthly installments`}
            />
            <StatCard
              label="Pre-tax maturity"
              value={formatINR(Math.round(summary.headlineValue))}
              valueClassName="text-instrument-rd"
              hint="Gross compound maturity"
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
            rates={`RD ${effectiveRate.toFixed(2)}% (Illustrative${isSenior ? ", incl. senior bonus" : ""})`}
            taxLabel={`${(taxSlab * 100).toFixed(0)}% slab + 4% cess`}
            inflationPct={inflation}
            asOf={defaults.asOf}
          />

          <Card className="space-y-6">
            <CardHeader
              title="Where your RD rupee goes"
              description="How slab taxation and CPI inflation impact recurring deposits"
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
            title="Year-by-year recurring accumulation schedule"
            description="Annual deposit balances, interest credits and CPI erosion"
            openLabel="View schedule"
            closeLabel="Hide schedule"
          >
            <ScheduleTable rows={yearlySeries} headlineClassName="text-instrument-rd" />
          </Disclosure>

          <Card muted className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-body">How this is calculated</h3>
            </div>

            <div className="space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                <strong className="text-body">Recurring compounding mechanics.</strong> Recurring
                deposits apply quarterly compounding to individual monthly tranches. In month{" "}
                <code>k</code>, deposit <code>D</code> accrues interest monthly at rate{" "}
                <code>r/12</code>, with total interest credited to principal at quarterly
                boundaries.
              </p>
              <p>
                <strong className="text-body">Taxation (Section 194A).</strong> Interest is subject
                to 10% TDS if aggregate bank interest exceeds ₹40,000 (₹50,000 for seniors), and is
                taxed at your full marginal income tax slab plus 4% cess.
              </p>
              <p>
                <strong className="text-body">Real purchasing power.</strong> Real value is computed
                by discounting cumulative installments against CPI inflation over time.
              </p>
            </div>
          </Card>

          <FaqAccordion items={FAQS} title="Recurring deposits and TDS" />

          <CtaBanner
            title="Compare this RD with SIP and PPF"
            description="Discover whether market-linked SIP or tax-free PPF is a better monthly wealth builder."
            to={compareUrl}
            actionLabel="Open comparator"
          />
        </section>
      </div>
    </div>
  );
};
