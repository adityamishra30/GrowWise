import React from "react";
import { Shield, BookOpen, Database, FileText } from "lucide-react";

export const Privacy: React.FC = () => (
  <div className="space-y-4 max-w-3xl">
    <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
      <Shield className="w-5 h-5" />
      <h1 className="text-2xl font-bold text-body">Privacy Policy</h1>
    </div>
    <div className="rounded-card border border-border bg-card p-6 space-y-3 text-sm text-muted leading-relaxed">
      <p>
        GrowWise India is committed to strict privacy. In Phase 0, all calculations and simulations
        execute client-side within your browser using our open-source TypeScript calculation engine.
      </p>
      <p>
        No financial numbers, projected corpus sizes, or personal income slab selections are
        recorded or transmitted.
      </p>
    </div>
  </div>
);

export const Terms: React.FC = () => (
  <div className="space-y-4 max-w-3xl">
    <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
      <FileText className="w-5 h-5" />
      <h1 className="text-2xl font-bold text-body">Terms of Use</h1>
    </div>
    <div className="rounded-card border border-border bg-card p-6 space-y-3 text-sm text-muted leading-relaxed">
      <p>
        GrowWise India provides educational, illustrative financial models and comparison graphs. We
        are not a registered SEBI investment advisor, broker, or financial intermediary.
      </p>
      <p>
        All calculations are based on standard mathematical compounding formulas and statutory tax
        provisions effective as of their stated dates.
      </p>
    </div>
  </div>
);

export const About: React.FC = () => (
  <div className="space-y-4 max-w-3xl">
    <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
      <BookOpen className="w-5 h-5" />
      <h1 className="text-2xl font-bold text-body">About GrowWise India</h1>
    </div>
    <div className="rounded-card border border-border bg-card p-6 space-y-3 text-sm text-muted leading-relaxed">
      <p>
        GrowWise India is an independent platform built to provide Indian retail investors with
        uncompromised clarity regarding where their money actually grows after accounting for taxes
        and inflation.
      </p>
      <p>
        The platform operates on a single principle: compare all instruments with identical cash
        flows and show true purchasing power.
      </p>
    </div>
  </div>
);

export const DataSources: React.FC = () => (
  <div className="space-y-4 max-w-3xl">
    <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
      <Database className="w-5 h-5" />
      <h1 className="text-2xl font-bold text-body">Data Sources & Regulatory References</h1>
    </div>
    <div className="rounded-card border border-border bg-card p-6 space-y-3 text-sm text-muted leading-relaxed">
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Income Tax Department of India:</strong> Finance (No. 2) Act 2024 capital gains
          restructuring guidelines (Section 112A, 111A).
        </li>
        <li>
          <strong>Reserve Bank of India (RBI):</strong> Bank deposit interest guidelines and
          quarterly compounding conventions (DBOD/Master Circulars).
        </li>
        <li>
          <strong>Ministry of Finance:</strong> Small savings quarterly interest rate notifications
          (PPF rate notifications).
        </li>
      </ul>
    </div>
  </div>
);
