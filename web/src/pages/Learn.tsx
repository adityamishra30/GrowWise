import React from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  FileText,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardHeader, PageHeader } from "../components/ui";

interface Guide {
  icon: LucideIcon;
  /** Tinted square behind the icon */
  iconWrapClassName: string;
  title: string;
  body: React.ReactNode;
  footer: string;
  footerClassName: string;
}

const GUIDES: Guide[] = [
  {
    icon: FileText,
    iconWrapClassName: "bg-indigo-500/10 text-primary dark:text-indigo-400",
    title: "Finance Act 2024 tax restructuring",
    body: "The July 2024 Union Budget restructured capital gains taxes across India. Long-Term Capital Gains (LTCG) on listed equities and equity mutual funds moved from 10% to 12.5%, with the annual exemption limit increased from ₹1,00,000 to ₹1,25,000. Short-Term Capital Gains (STCG) on equity rose from 15% to 20%.",
    footer: "Applicable for FY 2024-25 through FY 2026-27 →",
    footerClassName: "text-primary dark:text-indigo-400",
  },
  {
    icon: HelpCircle,
    iconWrapClassName: "bg-blue-500/10 text-instrument-fd",
    title: "RBI quarterly compounding matrix",
    body: (
      <>
        Under Master Direction &ndash; Reserve Bank of India (Interest Rate on Deposits) Directions,
        Indian commercial banks compound term deposit interest quarterly. In month <code>k</code>,
        interest accrues as <code>Balance × (Rate / 12)</code>, and is credited to principal at
        months 3, 6, 9, and 12.
      </>
    ),
    footer: "Verified with RBI banking mandates →",
    footerClassName: "text-instrument-fd",
  },
  {
    icon: CheckCircle2,
    iconWrapClassName: "bg-purple-500/10 text-instrument-ppf",
    title: "Exempt-Exempt-Exempt (EEE) status",
    body: "Public Provident Fund (PPF) is one of India's few instruments that enjoy triple tax exemption: (1) Initial deposit deductible under Section 80C up to ₹1,50,000/yr, (2) Annual accrued interest is 100% tax-free, and (3) Entire maturity corpus is exempt from withdrawal taxes.",
    footer: "Section 80C & 10(11) of Income Tax Act →",
    footerClassName: "text-instrument-ppf",
  },
];

interface Equation {
  title: string;
  description: string;
  code: string;
}

const EQUATIONS: Equation[] = [
  {
    title: "1. Discrete bank compounding (FD/RD)",
    description:
      "Accrual keeps credited balance $B$ and accrued interest $A$. Each monthly interval $m$:",
    code: `B = B + deposit
A = A + B * (rate / 12)
if (m + 1) % 3 == 0:
    B = B + A; A = 0`,
  },
  {
    title: "2. Geometric real purchasing power",
    description:
      "Deflates future rupees back to baseline purchasing power using continuous geometric inflation:",
    code: `Deflator = (1 + inflation_rate) ^ (m / 12)
Real_Value = Post_Tax_Value / Deflator`,
  },
  {
    title: "3. Section 112A equity LTCG tax",
    description: "For holdings exceeding 12 months, exemption of ₹1,25,000 is applied annually:",
    code: `Taxable_Gain = max(0, Total_Gains - 125000)
LTCG_Tax = Taxable_Gain * 0.125 * 1.04  # 4% Cess`,
  },
  {
    title: "4. Fisher real return equation",
    description: "Calculates exact annualized inflation-discounted percentage return:",
    code: `Real_Return = ((1 + Post_Tax_XIRR) / (1 + CPI_Rate)) - 1`,
  },
];

export const Learn: React.FC = () => {
  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        eyebrow="Investor education and tax handbook"
        icon={BookOpen}
        iconClassName="text-emerald-600 dark:text-emerald-400"
        title="Indian investment math and tax regulations"
        description="Master the mathematics of Indian taxation, RBI compounding mandates, and purchasing power preservation."
        action={
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Open master comparator</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {GUIDES.map((guide) => {
          const Icon = guide.icon;

          return (
            <Card key={guide.title} className="space-y-4">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-control ${guide.iconWrapClassName}`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <h2 className="text-base font-bold text-body">{guide.title}</h2>
              <p className="text-sm leading-relaxed text-muted">{guide.body}</p>

              <div className={`pt-1 text-xs font-semibold ${guide.footerClassName}`}>
                {guide.footer}
              </div>
            </Card>
          );
        })}
      </div>

      <Card muted className="space-y-6">
        <CardHeader
          title="Mathematical equations used by the GrowWise engine"
          description="The exact accrual, deflation and tax steps the calculators run"
          icon={ShieldCheck}
          iconClassName="text-emerald-600 dark:text-emerald-400"
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {EQUATIONS.map((eq) => (
            <Card key={eq.title} className="space-y-2.5">
              <h3 className="text-sm font-bold text-body">{eq.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{eq.description}</p>
              <pre className="overflow-x-auto rounded bg-page p-2.5 font-mono text-xs text-body">
                {eq.code}
              </pre>
            </Card>
          ))}
        </div>
      </Card>
    </div>
  );
};
