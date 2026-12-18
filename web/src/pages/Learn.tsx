import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, FileText, CheckCircle2, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";

export const Learn: React.FC = () => {
  return (
    <div className="space-y-10 pb-16">
      {/* Header */}
      <div className="border-b border-border pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400 mb-1">
            <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Investor Education &amp; Tax Handbook
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Indian Investment Math &amp; Tax Regulations
          </h1>
          <p className="text-sm text-muted mt-1">
            Master the mathematics of Indian taxation, RBI compounding mandates, and purchasing power preservation.
          </p>
        </div>

        <Link
          to="/compare"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-control font-semibold text-xs text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors self-start md:self-auto"
        >
          <span>Open Master Comparator</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Guide Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Guide 1 */}
        <div className="p-6 rounded-card border border-border bg-card shadow-sm space-y-3">
          <div className="w-9 h-9 rounded-control bg-indigo-500/10 text-primary dark:text-indigo-400 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-body">Finance Act 2024 Tax Restructuring</h2>
          <p className="text-xs text-muted leading-relaxed">
            The July 2024 Union Budget restructured capital gains taxes across India. Long-Term Capital Gains (LTCG) on listed equities and equity mutual funds moved from 10% to 12.5%, with the annual exemption limit increased from ₹1,00,000 to ₹1,25,000. Short-Term Capital Gains (STCG) on equity rose from 15% to 20%.
          </p>
          <div className="pt-2 text-xs font-semibold text-primary dark:text-indigo-400">
            Applicable for FY 2024-25 through FY 2026-27 →
          </div>
        </div>

        {/* Guide 2 */}
        <div className="p-6 rounded-card border border-border bg-card shadow-sm space-y-3">
          <div className="w-9 h-9 rounded-control bg-blue-500/10 text-instrument-fd flex items-center justify-center">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-body">RBI Quarterly Compounding Matrix</h2>
          <p className="text-xs text-muted leading-relaxed">
            Under Master Direction &ndash; Reserve Bank of India (Interest Rate on Deposits) Directions, Indian commercial banks compound term deposit interest quarterly. In month <code>k</code>, interest accrues as <code>Balance × (Rate / 12)</code>, and is credited to principal at months 3, 6, 9, and 12.
          </p>
          <div className="pt-2 text-xs font-semibold text-instrument-fd">
            Verified with RBI Banking Mandates →
          </div>
        </div>

        {/* Guide 3 */}
        <div className="p-6 rounded-card border border-border bg-card shadow-sm space-y-3">
          <div className="w-9 h-9 rounded-control bg-purple-500/10 text-instrument-ppf flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-purple-600" />
          </div>
          <h2 className="text-base font-bold text-body">Exempt-Exempt-Exempt (EEE) Status</h2>
          <p className="text-xs text-muted leading-relaxed">
            Public Provident Fund (PPF) is one of India&apos;s few instruments that enjoy triple tax exemption: (1) Initial deposit deductible under Section 80C up to ₹1,50,000/yr, (2) Annual accrued interest is 100% tax-free, and (3) Entire maturity corpus is exempt from withdrawal taxes.
          </p>
          <div className="pt-2 text-xs font-semibold text-instrument-ppf">
            Section 80C &amp; 10(11) of Income Tax Act →
          </div>
        </div>
      </div>

      {/* In-Depth Mathematical Reference Section */}
      <div className="p-6 sm:p-8 rounded-card border border-border bg-page space-y-6">
        <div className="flex items-center gap-2 text-primary dark:text-indigo-400">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold uppercase tracking-wider text-body">
            Mathematical Equations Used by GrowWise Engine
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-muted leading-relaxed">
          <div className="p-4 rounded-control bg-card border border-border space-y-2">
            <h4 className="font-bold text-body text-sm">1. Discrete Bank Compounding (FD/RD)</h4>
            <p>
              Accrual keeps credited balance $B$ and accrued interest $A$. Each monthly interval $m$:
            </p>
            <pre className="p-2 rounded bg-page font-mono text-[11px] text-body overflow-x-auto">
              B = B + deposit
              A = A + B * (rate / 12)
              if (m + 1) % 3 == 0:
                  B = B + A; A = 0
            </pre>
          </div>

          <div className="p-4 rounded-control bg-card border border-border space-y-2">
            <h4 className="font-bold text-body text-sm">2. Geometric Real Purchasing Power</h4>
            <p>
              Deflates future rupees back to baseline purchasing power using continuous geometric inflation:
            </p>
            <pre className="p-2 rounded bg-page font-mono text-[11px] text-body overflow-x-auto">
              Deflator = (1 + inflation_rate) ^ (m / 12)
              Real_Value = Post_Tax_Value / Deflator
            </pre>
          </div>

          <div className="p-4 rounded-control bg-card border border-border space-y-2">
            <h4 className="font-bold text-body text-sm">3. Section 112A Equity LTCG Tax</h4>
            <p>
              For holdings exceeding 12 months, exemption of ₹1,25,000 is applied annually:
            </p>
            <pre className="p-2 rounded bg-page font-mono text-[11px] text-body overflow-x-auto">
              Taxable_Gain = max(0, Total_Gains - 125000)
              LTCG_Tax = Taxable_Gain * 0.125 * 1.04  # 4% Cess
            </pre>
          </div>

          <div className="p-4 rounded-control bg-card border border-border space-y-2">
            <h4 className="font-bold text-body text-sm">4. Fisher Real Return Equation</h4>
            <p>
              Calculates exact annualized inflation-discounted percentage return:
            </p>
            <pre className="p-2 rounded bg-page font-mono text-[11px] text-body overflow-x-auto">
              Real_Return = ((1 + Post_Tax_XIRR) / (1 + CPI_Rate)) - 1
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
