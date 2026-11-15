import React from "react";
import { Shield, BookOpen, Database, FileText, AlertTriangle, CheckCircle } from "lucide-react";

const DraftBanner = () => (
  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-4">
    <AlertTriangle className="w-3.5 h-3.5" />
    <span>Draft, to be reviewed before launch</span>
  </div>
);

export const Disclaimer: React.FC = () => (
  <div className="space-y-6 max-w-4xl py-6">
    <DraftBanner />
    <div className="space-y-2">
      <div className="flex items-center space-x-2.5 text-primary dark:text-indigo-400">
        <AlertTriangle className="w-6 h-6 text-amber-500" />
        <h1 className="text-3xl font-bold text-body tracking-tight">Regulatory & Educational Disclaimer</h1>
      </div>
      <p className="text-sm text-muted">Statutory notice under SEBI (Investment Advisers) Regulations, 2013.</p>
    </div>

    <div className="rounded-card border border-border bg-card p-6 sm:p-8 space-y-5 text-sm text-muted leading-relaxed">
      <div className="p-4 rounded-control bg-amber-500/5 border border-amber-500/20 text-body space-y-2">
        <h3 className="font-semibold text-amber-700 dark:text-amber-300">Important Advisory</h3>
        <p className="text-sm">
          GrowWise India is an educational financial modeling and analytical tool. GrowWise India Financial Technologies Pvt Ltd is <strong>not</strong> a SEBI-registered Investment Adviser (RIA), Portfolio Manager, or Stock Broker.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">1. Illustrative Calculations Only</h2>
        <p>
          Calculations presented across all calculators (FD, RD, SIP, Lumpsum, PPF, Comparator) are purely illustrative and intended to demonstrate mathematical compounding mechanics, statutory tax provisions, and CPI-based inflation deflation. Past performance and historical returns do not predict or guarantee future outcomes.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">2. Default Interest Rates & Benchmarks</h2>
        <p>
          Unless explicitly flagged as a statutory notified rate (such as Public Provident Fund notified by the Ministry of Finance, Government of India), interest rates and equity growth assumptions are representative defaults. Actual returns offered by scheduled commercial banks, small finance banks, or asset management companies will vary.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">3. Statutory Tax Treatment</h2>
        <p>
          Tax implications are modeled according to the Finance (No. 2) Act 2024 provisions applicable for FY 2026-27 (Section 112A equity LTCG at 12.5% beyond ₹1.25 Lakh threshold; Section 111A STCG at 20%; Section 194A TDS; and standard individual slab rates plus 4% health & education cess). Individual tax liability varies by individual filing status, deductions, and surcharge. Consult a Chartered Accountant (CA) or certified tax advisor for individual tax planning.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">4. No Financial Intermediation</h2>
        <p>
          GrowWise does not accept client deposits, handle investment funds, distribute mutual funds, or execute financial transactions. We do not receive commissions from banks or fund houses for model comparisons.
        </p>
      </div>
    </div>
  </div>
);

export const Privacy: React.FC = () => (
  <div className="space-y-6 max-w-4xl py-6">
    <DraftBanner />
    <div className="space-y-2">
      <div className="flex items-center space-x-2.5 text-primary dark:text-indigo-400">
        <Shield className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
        <h1 className="text-3xl font-bold text-body tracking-tight">Privacy Policy</h1>
      </div>
      <p className="text-sm text-muted">Effective Date: October 2026 • Client-side calculation security</p>
    </div>

    <div className="rounded-card border border-border bg-card p-6 sm:p-8 space-y-5 text-sm text-muted leading-relaxed">
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">1. Client-Side Financial Simulation Guarantee</h2>
        <p>
          GrowWise India calculates investment projections locally inside your browser using our open-source TypeScript engine. When you adjust deposit amounts, time horizons, custom bank rates, or tax slab choices in our calculators and comparator, this financial data is processed purely in client memory and is never transmitted to our remote servers.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">2. Local Storage Usage</h2>
        <p>
          We store your visual preferences (light/dark mode toggle) and custom saved scenarios in your browser's standard <code>localStorage</code>. You can export or erase this stored data at any time via your Profile settings.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">3. Passwordless Authentication & Session State</h2>
        <p>
          In demo preview mode, authentication uses temporary email session state. No passwords or sensitive KYC credentials are ever requested or stored.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">4. Data Rights under DPDP Act 2023</h2>
        <p>
          GrowWise respects the Digital Personal Data Protection Act, 2023 (India). Users hold complete ownership over their simulated scenarios and can wipe all local storage tokens with a single click.
        </p>
      </div>
    </div>
  </div>
);

export const Terms: React.FC = () => (
  <div className="space-y-6 max-w-4xl py-6">
    <DraftBanner />
    <div className="space-y-2">
      <div className="flex items-center space-x-2.5 text-primary dark:text-indigo-400">
        <FileText className="w-6 h-6 text-primary dark:text-indigo-400" />
        <h1 className="text-3xl font-bold text-body tracking-tight">Terms of Use</h1>
      </div>
      <p className="text-sm text-muted">Legal terms governing the use of GrowWise India web utilities</p>
    </div>

    <div className="rounded-card border border-border bg-card p-6 sm:p-8 space-y-5 text-sm text-muted leading-relaxed">
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">1. Acceptance of Terms</h2>
        <p>
          By accessing and using GrowWise India ("the Website"), you acknowledge that you have read, understood, and agreed to these Terms of Use and our Regulatory Disclaimer.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">2. Purely Educational Purpose</h2>
        <p>
          The materials, calculation results, graphs, and structured verdict summaries provided on GrowWise are solely for analytical and educational purposes. Nothing on this website constitutes financial, tax, or investment advice under Indian law.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">3. Mathematical Precision & Disclaimer of Warranties</h2>
        <p>
          While GrowWise adheres to standard financial mathematics (including quarterly compounding for bank deposits, lot-based capital gains taxation under Section 112A, and monthly compounding with annual step-up), we make no express or implied warranty that the projections will match actual institutional accounts or future inflation indices.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-body">4. Intellectual Property</h2>
        <p>
          The calculation engine architecture, comparison visualizers, and brand identity of GrowWise India are proprietary. The core calculation engine source code is licensed under permissive open-source guidelines as indicated in the repository.
        </p>
      </div>
    </div>
  </div>
);

export const About: React.FC = () => (
  <div className="space-y-6 max-w-4xl py-6">
    <DraftBanner />
    <div className="space-y-2">
      <div className="flex items-center space-x-2.5 text-primary dark:text-indigo-400">
        <BookOpen className="w-6 h-6 text-primary dark:text-indigo-400" />
        <h1 className="text-3xl font-bold text-body tracking-tight">About GrowWise India</h1>
      </div>
      <p className="text-sm text-muted">Eliminating financial bias through mathematical clarity and transparency</p>
    </div>

    <div className="rounded-card border border-border bg-card p-6 sm:p-8 space-y-6 text-sm text-muted leading-relaxed">
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-body">Our Mission</h2>
        <p>
          Indian savers work hard for their capital, yet most comparison calculators present misleading nominal projections that ignore two silent wealth destroyers: <strong>Income Tax</strong> and <strong>Inflation</strong>.
        </p>
        <p>
          A ₹1 Crore headline corpus after 15 years sounds impressive, but when adjusted for 30% tax brackets and 6% annual inflation, its actual purchasing power in today's money is under ₹35 Lakh. GrowWise was created to bring unvarnished truth to Indian households before they make multi-decade financial commitments.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center gap-2 text-primary dark:text-indigo-400 font-semibold text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Unified Cash Flows</span>
          </div>
          <p className="text-xs text-muted">
            All comparison instruments use the identical rupee investment timing, monthly deposits, and annual step-up schedule.
          </p>
        </div>

        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center gap-2 text-primary dark:text-indigo-400 font-semibold text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Statutory Realism</span>
          </div>
          <p className="text-xs text-muted">
            Updated for Finance Act 2024 with 12.5% equity LTCG, ₹1.25L exemption, PPF ₹1.5L annual deposit caps, and RBI quarterly compounding.
          </p>
        </div>

        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center gap-2 text-primary dark:text-indigo-400 font-semibold text-sm">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Zero Brokerage Bias</span>
          </div>
          <p className="text-xs text-muted">
            No affiliate links, no mutual fund push, no product sales. Just pure financial math in your service.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export const DataSources: React.FC = () => (
  <div className="space-y-6 max-w-4xl py-6">
    <DraftBanner />
    <div className="space-y-2">
      <div className="flex items-center space-x-2.5 text-primary dark:text-indigo-400">
        <Database className="w-6 h-6 text-primary dark:text-indigo-400" />
        <h1 className="text-3xl font-bold text-body tracking-tight">Data Sources & Regulatory Audit</h1>
      </div>
      <p className="text-sm text-muted">Primary statutory authorities and gazette notifications backing our calculation models</p>
    </div>

    <div className="rounded-card border border-border bg-card p-6 sm:p-8 space-y-6 text-sm text-muted leading-relaxed">
      <div className="space-y-4">
        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-body text-sm">1. Central Board of Direct Taxes (CBDT) & Finance Act 2024</h3>
            <span className="text-xs px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">Statutory</span>
          </div>
          <p className="text-xs text-muted">
            Section 112A & Section 111A capital gains tax restructuring: Long-term equity gains taxed at 12.5% above ₹1,25,000 exemption limit per fiscal year; Short-term capital gains at 20%; 4% Health & Education Cess on total tax liability.
          </p>
        </div>

        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-body text-sm">2. Reserve Bank of India (RBI) Compounding Master Directions</h3>
            <span className="text-xs px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">Statutory</span>
          </div>
          <p className="text-xs text-muted">
            Master Direction – Reserve Bank of India (Interest Rate on Deposits) Directions: Commercial banks compound interest at quarterly intervals on term deposits and recurring deposits, credited to principal at quarter boundaries.
          </p>
        </div>

        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-body text-sm">3. Ministry of Finance — Small Savings Schemes</h3>
            <span className="text-xs px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">Notified</span>
          </div>
          <p className="text-xs text-muted">
            Government of India Gazette Notification for Public Provident Fund (PPF): 7.10% annual rate compounded yearly, with statutory deposit cap of ₹1,50,000 per financial year and EEE (Exempt-Exempt-Exempt) tax status under Section 80C.
          </p>
        </div>

        <div className="p-4 rounded-control bg-page border border-border space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-body text-sm">4. Ministry of Statistics and Programme Implementation (MOSPI)</h3>
            <span className="text-xs px-2 py-0.5 rounded-pill bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-medium">Benchmark</span>
          </div>
          <p className="text-xs text-muted">
            Consumer Price Index (Combined) Inflation: Baseline long-term domestic CPI benchmark of 6.00% used for calculating real purchasing power deflation (Real Value = Post-Tax Value / (1 + i)^t).
          </p>
        </div>
      </div>
    </div>
  </div>
);
