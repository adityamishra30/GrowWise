import React, { useMemo } from "react";
import {
  BookOpen,
  Calculator,
  Calendar,
  Scale,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  formatCompactINR,
  formatINR,
  getDefaultRates,
  getInstrumentRule,
  getTaxRules,
} from "@growwise/engine";
import { Badge, Card, CardHeader, PageHeader } from "../components/ui";

export const Methodology: React.FC = () => {
  const defaults = useMemo(() => getDefaultRates(), []);
  const taxRules = useMemo(() => getTaxRules(), []);
  const fdRule = useMemo(() => getInstrumentRule("fd"), []);
  const rdRule = useMemo(() => getInstrumentRule("rd"), []);
  const ppfRule = useMemo(() => getInstrumentRule("ppf"), []);

  const cessPct = (taxRules.cessRate * 100).toFixed(0);
  const ltcgPct = (taxRules.equityLtcgRate * 100).toFixed(1);
  const stcgPct = (taxRules.equityStcgRate * 100).toFixed(0);
  const ltcgExempt = formatCompactINR(taxRules.equityLtcgExemptionLimit);
  const ppfCap = ppfRule?.annualDepositCap ?? 150000;
  const ppfYears = ppfRule ? Math.round(ppfRule.lockInMonths / 12) : 15;

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        icon={BookOpen}
        iconClassName="text-primary dark:text-indigo-400"
        eyebrow="Transparent Calculation Methodology"
        title="How GrowWise Calculates Your Real Returns"
        description="Plain-language explanation of every formula, tax rule, and assumption used by @growwise/engine. Every rate and threshold on this page is read directly from the engine's versioned config."
        action={
          <div className="flex flex-wrap gap-2">
            <Badge className="gap-1.5 border-border bg-page text-muted">
              <Calendar className="h-3.5 w-3.5" />
              <span>Rates as of {defaults.asOf}</span>
            </Badge>
            <Badge className="gap-1.5 border-border bg-page text-muted">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Tax rules from {taxRules.effectiveFrom}</span>
            </Badge>
          </div>
        }
      />

      {/* Core concepts */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <CardHeader icon={TrendingUp} title='What "Real Value in Today&apos;s Money" Means' />
          <p className="text-sm leading-relaxed text-muted">
            A rupee ten years from now buys less than a rupee today because prices rise over time
            (inflation). After calculating your balance and deducting taxes, GrowWise divides by{" "}
            <code className="rounded bg-page px-1.5 py-0.5 text-xs text-body">
              (1 + inflation) ^ (months / 12)
            </code>
            . The default inflation assumption is{" "}
            <strong className="text-body">{defaults.inflation.toFixed(1)}% per year</strong>.
          </p>
          <p className="text-xs leading-relaxed text-muted">
            If your real value is lower than what you invested (adjusted to today&apos;s money),
            your purchasing power went down even if the bank statement shows a bigger number.
          </p>
        </Card>

        <Card className="space-y-3">
          <CardHeader icon={Scale} title="Same Cash Flows for Every Instrument" />
          <p className="text-sm leading-relaxed text-muted">
            To keep comparisons fair, the Master Comparator sends the{" "}
            <strong className="text-body">exact same money</strong> into every selected instrument:
            your upfront lumpsum plus monthly deposits at the start of each month, stepped up every
            12 months by your chosen step-up percentage.
          </p>
          <p className="text-xs leading-relaxed text-muted">
            The only exception is PPF, which legally stops accepting deposits above{" "}
            <strong className="text-body">{formatINR(ppfCap)}</strong> in any 12-month investment
            year. When any instrument receives less capital because of that cap, GrowWise ranks
            options by <strong className="text-body">annualised real return</strong> rather than
            final rupee value so unequal deposits do not distort the comparison.
          </p>
        </Card>
      </div>

      {/* Instrument models */}
      <Card className="space-y-6">
        <CardHeader icon={Calculator} title="How Each Instrument Is Modelled" />

        <div className="divide-y divide-border text-sm">
          <div className="space-y-2 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-instrument-fd" />
              <h3 className="font-bold text-body">
                Fixed Deposit (FD) &amp; Recurring Deposit (RD)
              </h3>
              <Badge className="border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                Illustrative ({defaults.rates.fd.toFixed(1)}% / {defaults.rates.rd.toFixed(1)}%)
              </Badge>
            </div>
            <p className="leading-relaxed text-muted">
              Interest accrues monthly on the credited balance and is added to principal every{" "}
              <strong className="text-body">{fdRule?.creditEveryMonths ?? 3} months</strong>{" "}
              (quarterly compounding, matching Indian bank convention; RD also compounds every{" "}
              {rdRule?.creditEveryMonths ?? 3} months). Each recurring deposit in the comparator is
              modelled as its own deposit earning the stated rate.
            </p>
            <p className="text-xs leading-relaxed text-muted">
              <strong className="text-body">Tax:</strong> Interest is taxed every 12 months at your
              selected income-tax slab plus <strong className="text-body">{cessPct}% cess</strong>,
              deducted from the account balance so post-tax projections reflect lost compounding on
              the tax paid. Senior citizen bonus adds{" "}
              <strong className="text-body">+{defaults.seniorBonus.toFixed(2)}%</strong> to FD and
              RD only.
            </p>
          </div>

          <div className="space-y-2 py-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-instrument-sip" />
              <h3 className="font-bold text-body">Equity Mutual Fund (SIP &amp; Lumpsum)</h3>
              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                Illustrative ({defaults.rates.sip.toFixed(1)}% gross)
              </Badge>
            </div>
            <p className="leading-relaxed text-muted">
              Compounded monthly using the effective monthly rate{" "}
              <code className="rounded bg-page px-1.5 py-0.5 text-xs text-body">
                (1 + netRate)^(1/12) - 1
              </code>
              , where <code className="text-xs text-body">netRate</code> equals your expected gross
              return minus the yearly fund expense ratio (default Direct{" "}
              <strong className="text-body">{defaults.expenseRatioDefaults.direct}%</strong>,
              Regular{" "}
              <strong className="text-body">{defaults.expenseRatioDefaults.regular}%</strong>).
            </p>
            <p className="text-xs leading-relaxed text-muted">
              <strong className="text-body">Tax:</strong> Computed as if every unit were sold at the
              end of the period, lot by lot. Lots held for more than{" "}
              <strong className="text-body">{taxRules.equityHoldingPeriodMonths} months</strong>{" "}
              are taxed as long-term capital gains (LTCG) at{" "}
              <strong className="text-body">{ltcgPct}%</strong> above{" "}
              <strong className="text-body">{ltcgExempt}</strong> per year plus {cessPct}% cess.
              Lots held {taxRules.equityHoldingPeriodMonths} months or less are taxed as short-term
              capital gains (STCG) at <strong className="text-body">{stcgPct}%</strong> plus{" "}
              {cessPct}% cess with no exemption.
            </p>
          </div>

          <div className="space-y-2 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-instrument-ppf" />
              <h3 className="font-bold text-body">Public Provident Fund (PPF)</h3>
              <Badge className="border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400">
                Notified ({defaults.rates.ppf.toFixed(1)}%)
              </Badge>
            </div>
            <p className="leading-relaxed text-muted">
              Interest accrues monthly and is credited once every{" "}
              <strong className="text-body">{ppfRule?.creditEveryMonths ?? 12} months</strong>.
              Deposits are capped at <strong className="text-body">{formatINR(ppfCap)}</strong> per
              12-month investment year; any excess is rejected and shown clearly in warnings. PPF
              has a statutory <strong className="text-body">{ppfYears}-year lock-in</strong> and
              exempt-exempt-exempt (EEE) tax-free status.
            </p>
          </div>
        </div>
      </Card>

      {/* Constant inflation & Not modelled */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <CardHeader icon={TrendingUp} title="How Inflation & Returns Are Summarised" />
          <p className="text-sm leading-relaxed text-muted">
            Inflation is modelled as a <strong className="text-body">constant yearly rate</strong>{" "}
            applied smoothly across the horizon. Both future values and past deposits are
            discounted to today&apos;s rupees so gains and losses remain comparable.
          </p>
          <p className="text-xs leading-relaxed text-muted">
            Annualised returns (XIRR) are solved via bisection on the monthly cash-flow series, and
            real annual return follows the Fisher formula:{" "}
            <code className="rounded bg-page px-1.5 py-0.5 text-xs text-body">
              (1 + postTaxXirr) / (1 + inflation) - 1
            </code>
            .
          </p>
        </Card>

        <Card className="space-y-3 border-amber-500/30 bg-amber-500/5">
          <CardHeader
            icon={AlertTriangle}
            iconClassName="text-amber-600 dark:text-amber-400"
            title="What Is NOT Modelled"
          />
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted">
            <li>Income-tax surcharge or Section 87A rebate eligibility thresholds.</li>
            <li>
              Exact bank TDS deduction timing (TDS is advance tax credited against your final slab
              liability).
            </li>
            <li>Capital-loss set-off, carry-forward, or harvesting strategies across years.</li>
            <li>Minor day-count, financial-year boundary, and paise rounding differences.</li>
            <li>Mutual fund exit loads, STT, stamp duty, or tracking error.</li>
            <li>Future interest-rate, inflation, or tax-law changes during the holding term.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
