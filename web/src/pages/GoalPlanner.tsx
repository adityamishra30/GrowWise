import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Target,
  Home as HomeIcon,
  Car,
  Heart,
  GraduationCap,
  Sunset,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Info,
  ArrowRight,
  PlusCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  fd,
  rd,
  sip,
  ppf,
  formatCompactINR,
  formatINR,
  getDefaultRates,
  getInstrumentRule,
  solveMonthlyForTarget,
} from "@growwise/engine";
import type {
  CalculationResult,
  GoalInstrumentId,
  GoalTargetBasis,
} from "@growwise/engine";
import {
  AmountField,
  AssumptionsStrip,
  Badge,
  Card,
  CardHeader,
  PageHeader,
  RateField,
  SegmentedField,
  SliderField,
  TaxSlabField,
} from "../components/ui";
import type { SegmentedOption } from "../components/ui";
import { loadUserPreferences } from "../lib/preferences";

interface GoalPreset {
  id: string;
  label: string;
  icon: LucideIcon;
  defaultTarget: number;
  defaultYears: number;
}

const GOAL_PRESETS: readonly GoalPreset[] = [
  { id: "House", label: "House", icon: HomeIcon, defaultTarget: 5_000_000, defaultYears: 10 },
  { id: "Car", label: "Car", icon: Car, defaultTarget: 1_500_000, defaultYears: 5 },
  { id: "Wedding", label: "Wedding", icon: Heart, defaultTarget: 2_000_000, defaultYears: 7 },
  {
    id: "Education",
    label: "Education",
    icon: GraduationCap,
    defaultTarget: 2_500_000,
    defaultYears: 12,
  },
  { id: "Retirement", label: "Retirement", icon: Sunset, defaultTarget: 20_000_000, defaultYears: 20 },
  { id: "Custom", label: "Custom", icon: Sparkles, defaultTarget: 1_000_000, defaultYears: 8 },
];

const TARGET_BASIS_OPTIONS: readonly SegmentedOption<GoalTargetBasis>[] = [
  { value: "real", label: "In today's money" },
  { value: "nominal", label: "In future rupees" },
];

const INSTRUMENT_ORDER: readonly GoalInstrumentId[] = ["rd", "fd", "sip", "ppf"];

function runWithExtraMonthly(
  instrumentId: GoalInstrumentId,
  params: {
    initialLumpsum: number;
    monthlyDeposit: number;
    tenureMonths: number;
    stepUpPercentage: number;
    annualInflationRate: number;
    investorTaxSlabRate: number;
    expenseRatio: number;
  }
): CalculationResult {
  switch (instrumentId) {
    case "fd":
      return fd(params);
    case "rd":
      return rd(params);
    case "sip":
      return sip(params);
    case "ppf":
      return ppf(params);
  }
}

export const GoalPlanner: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  const [goalPreset, setGoalPreset] = useState<string>("House");
  const [customGoalName, setCustomGoalName] = useState<string>("My Goal");
  const [targetAmount, setTargetAmount] = useState<number>(5_000_000);
  const [years, setYears] = useState<number>(10);
  const [currentSavings, setCurrentSavings] = useState<number>(200_000);
  const [targetBasis, setTargetBasis] = useState<GoalTargetBasis>("real");
  const [inflation, setInflation] = useState<number>(savedPrefs?.inflation ?? defaults.inflation);
  const [taxSlab, setTaxSlab] = useState<number>(savedPrefs?.taxSlab ?? 0.3);
  const [stepUp, setStepUp] = useState<number>(0);
  const [extraMonthly, setExtraMonthly] = useState<number>(500);

  const activeGoalName =
    goalPreset === "Custom" ? customGoalName.trim() || "Custom Goal" : goalPreset;

  const handleSelectPreset = (preset: GoalPreset) => {
    setGoalPreset(preset.id);
    if (preset.id !== "Custom") {
      setTargetAmount(preset.defaultTarget);
      setYears(preset.defaultYears);
    }
  };

  const tenureMonths = Math.max(0, Math.round(years)) * 12;

  const plans = useMemo(() => {
    return INSTRUMENT_ORDER.map((instrumentId) => {
      const rule = getInstrumentRule(instrumentId);
      const solved = solveMonthlyForTarget({
        instrumentId,
        targetAmount,
        tenureMonths,
        initialLumpsum: currentSavings,
        targetBasis,
        stepUpPercentage: stepUp,
        annualInflationRate: inflation,
        investorTaxSlabRate: taxSlab,
        expenseRatio: defaults.expenseRatioDefaults.direct,
      });

      let whatIfResult: CalculationResult | null = null;
      if (
        extraMonthly > 0 &&
        tenureMonths >= 1 &&
        solved.status !== "unreachable" &&
        solved.monthlyDeposit !== null
      ) {
        whatIfResult = runWithExtraMonthly(instrumentId, {
          initialLumpsum: currentSavings,
          monthlyDeposit: solved.monthlyDeposit + extraMonthly,
          tenureMonths,
          stepUpPercentage: stepUp,
          annualInflationRate: inflation,
          investorTaxSlabRate: taxSlab,
          expenseRatio: defaults.expenseRatioDefaults.direct,
        });
      }

      const ratePct = defaults.rates[instrumentId];
      return { instrumentId, rule, ratePct, solved, whatIfResult };
    });
  }, [
    targetAmount,
    tenureMonths,
    currentSavings,
    targetBasis,
    stepUp,
    inflation,
    taxSlab,
    extraMonthly,
    defaults,
  ]);

  const compareHref = `/compare?lumpsum=${currentSavings}&monthly=${Math.max(
    1000,
    Math.round(
      plans.find((p) => p.instrumentId === "sip")?.solved.monthlyDeposit ?? 10000
    )
  )}&years=${Math.max(1, years)}&stepUp=${stepUp}&taxSlab=${taxSlab}&inflation=${inflation}`;

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        eyebrow="Target-Based Planning"
        icon={Target}
        title="Goal Planner"
        description="Work backwards from your target corpus. See the exact monthly investment needed across RD, FD, SIP, and PPF — net of taxes and inflation."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Inputs */}
        <aside className="lg:col-span-4 space-y-6">
          <Card className="space-y-5">
            <CardHeader title="Goal Details" />

            <div className="space-y-2">
              <span className="text-sm font-semibold text-body block">Goal</span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Goal name">
                {GOAL_PRESETS.map((preset) => {
                  const Icon = preset.icon;
                  const active = goalPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectPreset(preset)}
                      className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-control border text-xs font-semibold transition-colors ${
                        active
                          ? "border-primary bg-primary/10 text-primary dark:text-indigo-300"
                          : "border-border bg-page text-muted hover:text-body"
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
              {goalPreset === "Custom" && (
                <div className="pt-2">
                  <label htmlFor="custom-goal-name" className="text-xs font-medium text-muted block mb-1">
                    Custom goal name
                  </label>
                  <input
                    id="custom-goal-name"
                    type="text"
                    value={customGoalName}
                    onChange={(e) => setCustomGoalName(e.target.value)}
                    placeholder="e.g. Sabbatical, Startup Fund"
                    className="w-full px-3 py-2 rounded-control border border-border bg-page text-sm text-body focus:outline-none focus:border-primary"
                  />
                </div>
              )}
            </div>

            <AmountField
              label="Target Amount"
              value={targetAmount}
              onChange={setTargetAmount}
              min={10000}
              max={100_000_000}
              step={50000}
              hint={
                targetBasis === "real"
                  ? "What the goal would cost today"
                  : "Future post-tax rupee amount needed"
              }
            />

            <SegmentedField
              label="Target Basis"
              value={targetBasis}
              options={TARGET_BASIS_OPTIONS}
              onChange={setTargetBasis}
            />

            <div className="space-y-1">
              <SliderField
                label="Time Horizon"
                value={years}
                onChange={setYears}
                min={0}
                max={35}
                step={1}
                display={years === 1 ? "1 Year" : `${years} Years`}
              />
              {years === 0 && (
                <p className="text-xs text-muted">
                  Set at least 1 year to plan monthly deposits
                </p>
              )}
            </div>

            <AmountField
              label="Current Savings (Lumpsum)"
              value={currentSavings}
              onChange={setCurrentSavings}
              min={0}
              max={50_000_000}
              step={10000}
              hint="Already set aside toward this goal"
            />
          </Card>

          <Card className="space-y-5">
            <CardHeader title="Assumptions" />

            <RateField
              label="Inflation Rate (CPI)"
              value={inflation}
              onChange={setInflation}
              min={0}
              max={15}
              step={0.5}
            />

            <TaxSlabField label="Income Tax Slab" value={taxSlab} onChange={setTaxSlab} />

            <div className="space-y-1">
              <SliderField
                label="Annual Step-Up"
                value={stepUp}
                onChange={setStepUp}
                min={0}
                max={25}
                step={1}
                display={`${stepUp}% / yr`}
              />
              <p className="text-xs text-muted">
                Increase your monthly contribution each year
              </p>
            </div>
          </Card>
        </aside>

        {/* Right: Results */}
        <section className="lg:col-span-8 space-y-6">
          {/* Summary Banner */}
          <div className="rounded-card border border-border bg-page p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  Goal Plan
                </span>
                <Badge>
                  {targetBasis === "real" ? "Today's Money (Real)" : "Future Rupees (Post-Tax)"}
                </Badge>
              </div>
              <h2 className="text-xl font-extrabold text-body tracking-tight">
                {activeGoalName}: {formatCompactINR(targetAmount)} in{" "}
                {years === 1 ? "1 year" : `${years} years`}
              </h2>
              <p className="text-xs text-muted">
                Starting with {formatINR(currentSavings)} saved
                {stepUp > 0 ? ` • ${stepUp}% yearly step-up` : ""}
              </p>
            </div>
            <Link
              to={compareHref}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-primary hover:bg-primary-hover text-xs font-semibold text-white transition-colors shrink-0 self-start sm:self-center"
            >
              <span>Compare visually</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* What-if Slider */}
          <Card muted className="space-y-3">
            <div className="flex items-center gap-2 text-primary dark:text-indigo-400">
              <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-body">
                What if I invest {formatINR(extraMonthly)} more per month?
              </h3>
            </div>
            <SliderField
              label="Extra Monthly Deposit"
              value={extraMonthly}
              onChange={setExtraMonthly}
              min={0}
              max={10000}
              step={500}
              display={extraMonthly === 0 ? "₹0" : `+${formatINR(extraMonthly)} / mo`}
            />
          </Card>

          {/* Instrument Result Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {plans.map(({ instrumentId, rule, ratePct, solved, whatIfResult }) => {
              const color = rule?.color ?? "#2563EB";
              const isUnreachable = solved.status === "unreachable";
              const isAlreadyMet = solved.status === "already_met";
              const summary = solved.calculation?.summary;

              const baseMetric =
                summary !== undefined
                  ? targetBasis === "real"
                    ? summary.realValue
                    : summary.postTaxValue
                  : 0;
              const whatIfMetric =
                whatIfResult !== null
                  ? targetBasis === "real"
                    ? whatIfResult.summary.realValue
                    : whatIfResult.summary.postTaxValue
                  : null;
              const extraGain = whatIfMetric !== null ? whatIfMetric - baseMetric : 0;

              return (
                <Card key={instrumentId} className="flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-body">
                            {rule?.label ?? instrumentId.toUpperCase()}
                          </h3>
                          <span className="text-xs text-muted tabular-nums">
                            {instrumentId === "ppf"
                              ? `${ratePct.toFixed(1)}% notified (EEE)`
                              : instrumentId === "sip"
                                ? `${ratePct.toFixed(1)}% gross assumption (${defaults.expenseRatioDefaults.direct}% cost)`
                                : `${ratePct.toFixed(2)}% avg illustrative`}
                          </span>
                        </div>
                      </div>

                      {isAlreadyMet && (
                        <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3 mr-1 inline" aria-hidden="true" />
                          Met
                        </Badge>
                      )}
                      {isUnreachable && (
                        <Badge className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20">
                          <AlertTriangle className="w-3 h-3 mr-1 inline" aria-hidden="true" />
                          Unreachable
                        </Badge>
                      )}
                    </div>

                    {/* Main figure */}
                    <div className="rounded-control bg-page border border-border p-3.5">
                      <span className="text-xs text-muted block mb-0.5">
                        {isAlreadyMet
                          ? "Monthly deposit needed"
                          : isUnreachable
                            ? "Status"
                            : stepUp > 0
                              ? "Starting monthly deposit needed"
                              : "Monthly deposit needed"}
                      </span>
                      {isUnreachable ? (
                        <div className="space-y-1">
                          <p className="text-lg font-extrabold text-red-600 dark:text-red-400">
                            Target unreachable
                          </p>
                          <p className="text-xs text-muted leading-snug">{solved.message}</p>
                        </div>
                      ) : isAlreadyMet ? (
                        <div className="space-y-1">
                          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            ₹0 / mo
                          </p>
                          <p className="text-xs text-muted">{solved.message}</p>
                        </div>
                      ) : (
                        <p className="text-2xl font-extrabold text-body tabular-nums">
                          {formatINR(Math.ceil(solved.monthlyDeposit ?? 0))}
                          <span className="text-xs font-medium text-muted"> / mo</span>
                        </p>
                      )}
                    </div>

                    {/* Metrics breakdown */}
                    {summary && (
                      <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                        <div className="p-2.5 rounded-control bg-page/70 border border-border/60">
                          <span className="text-muted block">Total Invested</span>
                          <span className="font-bold text-body tabular-nums">
                            {formatCompactINR(summary.totalInvested)}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-control bg-page/70 border border-border/60">
                          <span className="text-muted block">
                            {isUnreachable && solved.reason === "ppf_cap"
                              ? "Max Real Value"
                              : "Real Value Reached"}
                          </span>
                          <span className="font-bold text-body tabular-nums">
                            {formatCompactINR(summary.realValue)}
                          </span>
                        </div>
                      </div>
                    )}

                    {targetBasis === "nominal" && summary && (
                      <div className="flex items-center justify-between text-xs px-1 text-muted">
                        <span>Post-tax future value:</span>
                        <strong className="text-body tabular-nums">
                          {formatCompactINR(summary.postTaxValue)}
                        </strong>
                      </div>
                    )}
                  </div>

                  {/* What-if outcome */}
                  {whatIfResult && extraMonthly > 0 && (
                    <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted">
                        With +{formatINR(extraMonthly)}/mo:
                      </span>
                      <div className="text-right tabular-nums">
                        <strong className="font-bold text-emerald-700 dark:text-emerald-400">
                          {formatCompactINR(whatIfMetric ?? 0)}
                        </strong>
                        <span className="text-muted block">
                          +{formatCompactINR(extraGain)}{" "}
                          {targetBasis === "real" ? "real" : "post-tax"}
                        </span>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <AssumptionsStrip
            rates={`RD ${defaults.rates.rd.toFixed(1)}% (Illustrative), FD ${defaults.rates.fd.toFixed(1)}% (Illustrative), SIP ${defaults.rates.sip.toFixed(1)}% gross (Illustrative), PPF ${defaults.rates.ppf.toFixed(1)}% (Notified)`}
            expenseRatioPct={defaults.expenseRatioDefaults.direct}
            taxLabel={`${(taxSlab * 100).toFixed(0)}% slab + 4% cess (FD/RD)`}
            inflationPct={inflation}
            stepUpPct={stepUp}
            asOf={defaults.asOf}
          />

          {/* Clear equity assumption note */}
          <div className="rounded-card border border-amber-500/20 bg-amber-500/10 p-4 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Note on equity returns:</strong> Mutual fund SIP projections use an assumed{" "}
              {defaults.rates.sip.toFixed(1)}% gross annual return (net of{" "}
              {defaults.expenseRatioDefaults.direct}% expense ratio and Section 112A capital gains
              tax). Equity returns are assumptions, fluctuate with markets, and are not guaranteed.
              Illustrative figures are for educational planning only — not investment advice.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
