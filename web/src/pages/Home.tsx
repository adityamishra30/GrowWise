import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp, ArrowRight, Shield, Layers, Scale, Sparkles } from "lucide-react";
import { formatINR, formatCompactINR } from "../lib/format";

export const Home: React.FC = () => {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto pt-6 pb-2 space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-pill bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-primary dark:text-indigo-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Phase 0 Foundation • GrowWise India</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-body">
          See Your <span className="text-semantic-gain">REAL</span> Returns After Tax and Inflation
        </h1>

        <p className="text-base sm:text-lg text-muted leading-relaxed">
          Headline interest rates hide taxes and inflation erosion. Compare Fixed Deposits,
          Recurring Deposits, SIPs, and PPF on one interactive graph with identical cash flows.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to="/compare"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-control text-sm font-semibold text-white bg-primary hover:bg-primary-hover shadow-md transition-colors"
          >
            <span>Launch Master Comparator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/real-returns"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-control text-sm font-semibold text-body bg-card border border-border hover:bg-page transition-colors"
          >
            <span>Explore Real Returns</span>
          </Link>
        </div>
      </section>

      {/* Feature / Instruments Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Comparator Card */}
        <div className="rounded-card border border-border bg-card p-6 space-y-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
          <div className="w-10 h-10 rounded-control bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-body">Master Comparator</h2>
          <p className="text-sm text-muted">
            Plot FD, RD, SIP, Lumpsum, and PPF on a single multi-instrument timeline with unified
            investor cash flows.
          </p>
          <Link
            to="/compare"
            className="inline-flex items-center text-sm font-semibold text-primary dark:text-indigo-400 hover:underline"
          >
            Compare Instruments →
          </Link>
        </div>

        {/* Real Returns Card */}
        <div className="rounded-card border border-border bg-card p-6 space-y-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
          <div className="w-10 h-10 rounded-control bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-body">Real Purchasing Power</h2>
          <p className="text-sm text-muted">
            Understand how 6% inflation turns a {formatINR(1000000)} nominal corpus into{" "}
            {formatCompactINR(558000)} of real purchasing power.
          </p>
          <Link
            to="/real-returns"
            className="inline-flex items-center text-sm font-semibold text-primary dark:text-indigo-400 hover:underline"
          >
            Calculate Real Value →
          </Link>
        </div>

        {/* Tax Rules Card */}
        <div className="rounded-card border border-border bg-card p-6 space-y-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors">
          <div className="w-10 h-10 rounded-control bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-body">Finance Act 2024 Tax Rules</h2>
          <p className="text-sm text-muted">
            Pre-loaded with 12.5% LTCG above ₹1.25L, 20% STCG, 4% cess, and bank FD slab deduction
            timelines.
          </p>
          <Link
            to="/rates"
            className="inline-flex items-center text-sm font-semibold text-primary dark:text-indigo-400 hover:underline"
          >
            View Live Tax & Rates →
          </Link>
        </div>
      </section>

      {/* Calculators Quick Navigation */}
      <section className="rounded-card border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-primary dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-body">Phase 1 Calculator Stubs</h3>
          </div>
          <span className="text-xs text-muted font-medium">Scaffolded with typed signatures</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          <Link
            to="/calculators/fd"
            className="p-3 rounded-control border border-border bg-page hover:border-instrument-fd transition-colors"
          >
            <div className="text-xs font-semibold text-instrument-fd">FIXED DEPOSIT</div>
            <div className="text-sm font-medium text-body mt-1">FD Calculator</div>
          </Link>
          <Link
            to="/calculators/rd"
            className="p-3 rounded-control border border-border bg-page hover:border-instrument-rd transition-colors"
          >
            <div className="text-xs font-semibold text-instrument-rd">RECURRING DEPOSIT</div>
            <div className="text-sm font-medium text-body mt-1">RD Calculator</div>
          </Link>
          <Link
            to="/calculators/sip"
            className="p-3 rounded-control border border-border bg-page hover:border-instrument-sip transition-colors"
          >
            <div className="text-xs font-semibold text-instrument-sip">MUTUAL FUNDS</div>
            <div className="text-sm font-medium text-body mt-1">SIP Calculator</div>
          </Link>
          <Link
            to="/calculators/lumpsum"
            className="p-3 rounded-control border border-border bg-page hover:border-instrument-lumpsum transition-colors"
          >
            <div className="text-xs font-semibold text-instrument-lumpsum">EQUITY LUMPSUM</div>
            <div className="text-sm font-medium text-body mt-1">Lumpsum Calculator</div>
          </Link>
          <Link
            to="/calculators/ppf"
            className="p-3 rounded-control border border-border bg-page hover:border-instrument-ppf transition-colors"
          >
            <div className="text-xs font-semibold text-instrument-ppf">SOVEREIGN PPF</div>
            <div className="text-sm font-medium text-body mt-1">PPF Calculator</div>
          </Link>
        </div>
      </section>
    </div>
  );
};
