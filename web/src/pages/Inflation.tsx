import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Flame, ArrowRight, ShieldCheck, Sliders } from "lucide-react";
import { calculateRealValue, formatINR, formatCompactINR } from "@growwise/engine";
import { loadUserPreferences } from "../lib/preferences";
import {
  AmountField,
  Badge,
  Card,
  CardHeader,
  PageHeader,
  RateField,
  SliderField,
  StatCard,
  StatGrid,
} from "../components/ui";

/** Horizons shown in the decay timeline, in years. */
const MILESTONE_YEARS = [1, 3, 5, 10, 15, 20];

/** Reference points marked under the CPI slider. */
const CPI_MARKERS = ["2% (target floor)", "6% (historical benchmark)", "10% (elevated)"];

export const Inflation: React.FC = () => {
  const savedPrefs = useMemo(() => loadUserPreferences(), []);

  const [initialAmount, setInitialAmount] = useState<number>(1000000);
  const [inflationRate, setInflationRate] = useState<number>(savedPrefs.inflation);
  const [years, setYears] = useState<number>(10);

  const realValue = calculateRealValue(initialAmount, inflationRate, years * 12);
  const purchasingPowerLost = initialAmount - realValue;
  const percentageLost = ((purchasingPowerLost / initialAmount) * 100).toFixed(1);

  const milestones = MILESTONE_YEARS.map((y) => {
    const val = calculateRealValue(initialAmount, inflationRate, y * 12);
    return {
      year: y,
      realValue: val,
      purchasingPowerLost: initialAmount - val,
      percentageLost: (((initialAmount - val) / initialAmount) * 100).toFixed(1),
    };
  });

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Purchasing erosion matrix"
        icon={Flame}
        iconClassName="text-amber-500"
        title="Inflation deflator and erosion engine"
        description="Evaluate how consumer price inflation systematically erodes the real purchasing power of cash and fixed income."
        action={
          <Link
            to={`/compare?lumpsum=${initialAmount}&monthly=0&years=${years}&inflation=${inflationRate}`}
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Beat inflation on master comparator</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <aside className="lg:col-span-5">
          <Card className="space-y-7 lg:sticky lg:top-24">
            <CardHeader
              title="Inflation parameters"
              icon={Sliders}
              badge={<Badge>CPI deflator</Badge>}
            />

            <AmountField
              label="Today's purchasing capital"
              value={initialAmount}
              onChange={setInitialAmount}
              min={50000}
              max={10000000}
              step={50000}
              presets={[500000, 1000000, 2500000, 5000000]}
            />

            <div className="space-y-2.5">
              <RateField
                label="Annual CPI inflation rate"
                value={inflationRate}
                onChange={setInflationRate}
                min={2}
                max={12}
                step={0.5}
              />
              <div className="flex justify-between text-xs text-muted">
                {CPI_MARKERS.map((marker) => (
                  <span key={marker}>{marker}</span>
                ))}
              </div>
            </div>

            <SliderField
              label="Time horizon"
              value={years}
              onChange={setYears}
              min={1}
              max={30}
              display={`${years} yr`}
            />
          </Card>
        </aside>

        {/* Output details */}
        <section className="space-y-8 lg:col-span-7">
          <StatGrid>
            <StatCard
              label="Future worth in today's goods"
              value={formatINR(Math.round(realValue))}
              hint={`What ${formatCompactINR(initialAmount)} buys after ${years} years`}
            />
            <StatCard
              emphasis
              label="Purchasing power destroyed"
              value={`-${formatINR(Math.round(purchasingPowerLost))}`}
              valueClassName="text-red-600 dark:text-red-400"
              hint={`${percentageLost}% of real value evaporated`}
              hintClassName="text-red-600 dark:text-red-400"
            />
          </StatGrid>

          <Card className="space-y-6">
            <CardHeader
              title="Purchasing power decay timeline"
              description={`Real value of today's capital at ${inflationRate}% CPI`}
              badge={<Badge>{inflationRate}% CPI</Badge>}
            />

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                    <th className="p-3">Horizon</th>
                    <th className="p-3">Real purchasing power</th>
                    <th className="p-3 text-right">Erosion percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-medium tabular-nums">
                  {milestones.map((m) => (
                    <tr key={m.year} className="transition-colors hover:bg-page">
                      <td className="p-3 font-semibold text-body">
                        {m.year} Year{m.year > 1 ? "s" : ""}
                      </td>
                      <td className="p-3 font-bold text-body">
                        {formatINR(Math.round(m.realValue))}
                      </td>
                      <td className="p-3 text-right font-bold text-red-600 dark:text-red-400">
                        -{m.percentageLost}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card muted className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm leading-relaxed text-muted">
              To preserve generational wealth in India, assets must yield greater than{" "}
              <code>Inflation ÷ (1 - Tax)</code>. For an investor in the 30% slab facing 6%
              inflation, any instrument earning less than <strong>8.72% nominal</strong> yields a
              net negative real return.
            </p>
          </Card>
        </section>
      </div>
    </div>
  );
};
