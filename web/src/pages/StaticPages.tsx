import React from "react";
import type { LucideIcon } from "lucide-react";
import { Shield, BookOpen, Database, FileText, AlertTriangle, CheckCircle } from "lucide-react";
import { calculateRealValue, formatCompactINR, getDefaultRates } from "@growwise/engine";
import { Badge, Card, PageHeader } from "../components/ui";

interface LegalSection {
  heading: string;
  body: React.ReactNode;
}

const DISCLAIMER_SECTIONS: LegalSection[] = [
  {
    heading: "1. Illustrative Calculations Only",
    body: "Calculations presented across all calculators (FD, RD, SIP, Lumpsum, PPF, Goal Planner, Comparator) are purely illustrative and intended to demonstrate mathematical compounding mechanics, statutory tax provisions, and CPI-based inflation deflation. Equity return figures are assumptions, not forecasts or guarantees.",
  },
  {
    heading: "2. Default Interest Rates & 'As Of' Dates",
    body: `Unless explicitly flagged as a statutory notified rate (such as Public Provident Fund notified by the Ministry of Finance, Government of India), interest rates and equity growth assumptions are representative illustrative defaults stored in configuration (currently as of ${getDefaultRates().asOf}). They are not live bank or AMC feeds. Actual rates offered by banks or fund houses will vary.`,
  },
  {
    heading: "3. Statutory Tax Treatment",
    body: "Tax implications are modeled according to the Finance (No. 2) Act 2024 provisions applicable for FY 2026-27 (Section 112A equity LTCG at 12.5% beyond ₹1.25 Lakh threshold; Section 111A STCG at 20%; Section 194A TDS; and standard individual slab rates plus 4% health & education cess). Individual tax liability varies by filing status, deductions, and surcharge. Consult a Chartered Accountant (CA) or certified tax advisor for individual tax planning.",
  },
  {
    heading: "4. No Financial Intermediation",
    body: "GrowWise does not accept client deposits, handle investment funds, distribute mutual funds, or execute financial transactions. We do not receive commissions from banks or fund houses for model comparisons.",
  },
];

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: "1. Client-Side Financial Simulation",
    body: "GrowWise India calculates investment projections locally inside your browser using our TypeScript engine. When you adjust deposit amounts, time horizons, custom bank rates, or tax slab choices in the calculators, Goal Planner, or comparator, this financial data is processed purely in browser memory and is never sent to a remote server.",
  },
  {
    heading: "2. Browser-Only Local Storage",
    body: (
      <>
        We store your visual preferences (light/dark mode), default assumptions, and saved demo
        scenarios in your browser&apos;s <code>localStorage</code>. There is no remote database
        attached to the web app. You can clear this stored data at any time via your Profile
        settings or browser controls.
      </>
    ),
  },
  {
    heading: "3. Demo Authentication Notice",
    body: "In the default demo mode (VITE_AUTH_MODE=demo), sign-in uses a local mock OTP flow stored only in browser localStorage. No real account server, passwords, or KYC credentials are used.",
  },
  {
    heading: "4. Optional Cookie-Free Analytics (Off by Default)",
    body: "By default, GrowWise loads zero analytics or tracking scripts. If the site operator explicitly sets VITE_ANALYTICS_DOMAIN at build time, a lightweight, privacy-friendly, cookie-free Plausible-style script is loaded to measure aggregate page views without personal profiling or cross-site cookies.",
  },
  {
    heading: "5. Data Rights under DPDP Act 2023",
    body: "Because simulated scenarios and preferences stay in your browser, you hold complete control over them and can erase all locally stored data with a single click.",
  },
];

const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: "1. Acceptance of Terms",
    body: 'By accessing and using GrowWise India ("the Website"), you acknowledge that you have read, understood, and agreed to these draft Terms of Use and our Regulatory Disclaimer.',
  },
  {
    heading: "2. Purely Educational Purpose",
    body: "The materials, calculation results, graphs, Goal Planner outputs, and structured verdict summaries provided on GrowWise are solely for analytical and educational purposes. Nothing on this website constitutes financial, tax, or investment advice under Indian law.",
  },
  {
    heading: "3. Illustrative Rates & Disclaimer of Warranties",
    body: `While GrowWise adheres to standard financial mathematics (including quarterly compounding for bank deposits, lot-based capital gains taxation under Section 112A, and monthly compounding with annual step-up), default rates are illustrative (as of ${getDefaultRates().asOf}) and equity returns are assumptions. We make no express or implied warranty that projections will match actual institutional accounts or future inflation indices.`,
  },
  {
    heading: "4. Browser-Only Demo Features",
    body: "Account sign-in and saved scenarios currently operate in browser-only demo mode using localStorage. Clearing browser data removes locally saved scenarios.",
  },
];

const ABOUT_PILLARS = [
  {
    title: "Unified Cash Flows",
    body: "All comparison instruments use the identical rupee investment timing, monthly deposits, and annual step-up schedule.",
  },
  {
    title: "Statutory Realism",
    body: "Updated for Finance Act 2024 with 12.5% equity LTCG, ₹1.25L exemption, PPF ₹1.5L annual deposit caps, and RBI quarterly compounding.",
  },
  {
    title: "Zero Brokerage Bias",
    body: "No affiliate links, no mutual fund push, no product sales. Just pure financial math in your service.",
  },
];

const EMERALD_TAG =
  "shrink-0 border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
const BLUE_TAG = "shrink-0 border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400";

const DATA_SOURCES = [
  {
    title: "1. Central Board of Direct Taxes (CBDT) & Finance Act 2024",
    tag: "Statutory",
    tagClassName: EMERALD_TAG,
    body: "Section 112A & Section 111A capital gains tax restructuring: Long-term equity gains taxed at 12.5% above ₹1,25,000 exemption limit per fiscal year; Short-term capital gains at 20%; 4% Health & Education Cess on total tax liability.",
  },
  {
    title: "2. Reserve Bank of India (RBI) Compounding Master Directions",
    tag: "Statutory",
    tagClassName: EMERALD_TAG,
    body: "Master Direction – Reserve Bank of India (Interest Rate on Deposits) Directions: Commercial banks compound interest at quarterly intervals on term deposits and recurring deposits, credited to principal at quarter boundaries.",
  },
  {
    title: "3. Ministry of Finance — Small Savings Schemes",
    tag: "Notified",
    tagClassName: EMERALD_TAG,
    body: "Government of India Gazette Notification for Public Provident Fund (PPF): 7.10% annual rate compounded yearly, with statutory deposit cap of ₹1,50,000 per financial year and EEE (Exempt-Exempt-Exempt) tax status under Section 80C.",
  },
  {
    title: "4. Ministry of Statistics and Programme Implementation (MOSPI)",
    tag: "Benchmark",
    tagClassName: BLUE_TAG,
    body: "Consumer Price Index (Combined) Inflation: Baseline long-term domestic CPI benchmark of 6.00% used for calculating real purchasing power deflation (Real Value = Post-Tax Value / (1 + i)^t).",
  },
];

interface StaticPageProps {
  eyebrow: string;
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

/** Shared frame for the five static/legal routes: draft badge, heading, content. */
const StaticPage: React.FC<StaticPageProps> = ({
  eyebrow,
  icon,
  iconClassName,
  title,
  description,
  children,
}) => (
  <div className="max-w-4xl space-y-8 pb-16">
    <PageHeader
      eyebrow={eyebrow}
      icon={icon}
      iconClassName={iconClassName}
      title={title}
      description={description}
      action={
        <Badge className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
          <span>Draft, to be reviewed by a lawyer before launch</span>
        </Badge>
      }
    />
    {children}
  </div>
);

/** One numbered clause of legal copy. */
const renderSection = ({ heading, body }: LegalSection) => (
  <div key={heading} className="space-y-3">
    <h2 className="text-base font-semibold text-body">{heading}</h2>
    <p>{body}</p>
  </div>
);

export const Disclaimer: React.FC = () => (
  <StaticPage
    eyebrow="Regulatory notice"
    icon={AlertTriangle}
    iconClassName="text-amber-500"
    title="Regulatory & Educational Disclaimer"
    description="Statutory notice under SEBI (Investment Advisers) Regulations, 2013."
  >
    <Card className="space-y-6 text-sm leading-relaxed text-muted">
      <div className="space-y-2 rounded-control border border-amber-500/20 bg-amber-500/5 p-4 text-body">
        <h3 className="font-semibold text-amber-700 dark:text-amber-300">Important Advisory</h3>
        <p className="text-sm">
          GrowWise India is an educational financial modeling and analytical tool. GrowWise India
          Financial Technologies Pvt Ltd is <strong>not</strong> a SEBI-registered Investment
          Adviser (RIA), Portfolio Manager, or Stock Broker.
        </p>
      </div>

      {DISCLAIMER_SECTIONS.map(renderSection)}
    </Card>
  </StaticPage>
);

export const Privacy: React.FC = () => (
  <StaticPage
    eyebrow="Legal"
    icon={Shield}
    iconClassName="text-emerald-600 dark:text-emerald-400"
    title="Privacy Policy"
    description="Effective Date: October 2026 • Client-side calculation security"
  >
    <Card className="space-y-6 text-sm leading-relaxed text-muted">
      {PRIVACY_SECTIONS.map(renderSection)}
    </Card>
  </StaticPage>
);

export const Terms: React.FC = () => (
  <StaticPage
    eyebrow="Legal"
    icon={FileText}
    title="Terms of Use"
    description="Legal terms governing the use of GrowWise India web utilities"
  >
    <Card className="space-y-6 text-sm leading-relaxed text-muted">
      {TERMS_SECTIONS.map(renderSection)}
    </Card>
  </StaticPage>
);

export const About: React.FC = () => (
  <StaticPage
    eyebrow="About us"
    icon={BookOpen}
    title="About GrowWise India"
    description="Eliminating financial bias through mathematical clarity and transparency"
  >
    <Card className="space-y-8 text-sm leading-relaxed text-muted">
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-body">Our Mission</h2>
        <p>
          Indian savers work hard for their capital, yet most comparison calculators present
          misleading nominal projections that ignore two silent wealth destroyers:{" "}
          <strong>Income Tax</strong> and <strong>Inflation</strong>.
        </p>
        <p>
          A ₹1 Crore headline corpus 15 years from now sounds impressive, but at{" "}
          {getDefaultRates().inflation.toFixed(1)}% illustrative annual inflation, its purchasing
          power in today&apos;s money is only{" "}
          <strong>
            {formatCompactINR(calculateRealValue(10000000, getDefaultRates().inflation, 15 * 12))}
          </strong>{" "}
          (before accounting for any tax drag). GrowWise was created to show Indian households
          post-tax, inflation-adjusted numbers clearly before multi-decade financial commitments.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {ABOUT_PILLARS.map((pillar) => (
          <div
            key={pillar.title}
            className="space-y-2 rounded-control border border-border bg-page p-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-primary dark:text-indigo-400">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              <span>{pillar.title}</span>
            </div>
            <p className="text-xs text-muted">{pillar.body}</p>
          </div>
        ))}
      </div>
    </Card>
  </StaticPage>
);

export const DataSources: React.FC = () => (
  <StaticPage
    eyebrow="Methodology"
    icon={Database}
    title="Data Sources & Regulatory Audit"
    description={`Illustrative benchmark defaults and statutory references (rates as of ${getDefaultRates().asOf})`}
  >
    <Card className="space-y-6 text-sm leading-relaxed text-muted">
      <div className="rounded-control border border-border bg-page p-4 text-xs text-body">
        <strong>Rates as of {getDefaultRates().asOf}:</strong> PPF uses the government-notified
        rate ({getDefaultRates().rates.ppf.toFixed(2)}%). Bank FD (
        {getDefaultRates().rates.fd.toFixed(2)}%), Bank RD (
        {getDefaultRates().rates.rd.toFixed(2)}%), Equity SIP (
        {getDefaultRates().rates.sip.toFixed(1)}% gross), and CPI inflation (
        {getDefaultRates().inflation.toFixed(1)}%) are illustrative defaults stored in{" "}
        <code>engine/src/config/default-rates.json</code>, not live feeds.
      </div>
      {DATA_SOURCES.map((source) => (
        <div
          key={source.title}
          className="space-y-2 rounded-control border border-border bg-page p-4"
        >
          <div className="flex items-center justify-between gap-6">
            <h3 className="text-sm font-semibold text-body">{source.title}</h3>
            <Badge className={source.tagClassName}>{source.tag}</Badge>
          </div>
          <p className="text-xs text-muted">{source.body}</p>
        </div>
      ))}
    </Card>
  </StaticPage>
);
