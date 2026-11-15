import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp, ShieldCheck, AlertCircle, ArrowUpRight } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-card border-t border-border mt-20 pt-16 pb-12 transition-colors">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Brand & Compliance Badges (span 4) */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-control bg-primary text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:bg-primary-hover transition-colors">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-bold text-lg tracking-tight text-body">GrowWise</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  .in
                </span>
              </div>
            </Link>

            <p className="text-sm text-muted leading-relaxed max-w-sm">
              Transparent, tax-aware, and inflation-adjusted wealth intelligence for Indian investors. Eliminating speculative gamification through mathematical honesty.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center px-2.5 py-1 rounded-pill bg-page border border-border text-xs font-medium text-muted">
                Updated for Finance Act 2024 / FY 2026-27
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-medium">
                Section 112A & 111A compliant
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-pill bg-page border border-border text-xs font-medium text-muted">
                RBI compounding rules
              </span>
            </div>
          </div>

          {/* Column 2: Calculators (span 3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-body uppercase tracking-wider">
              Investment Calculators
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link to="/calculators/fd" className="hover:text-body transition-colors">
                  Bank Fixed Deposit (FD)
                </Link>
              </li>
              <li>
                <Link to="/calculators/rd" className="hover:text-body transition-colors">
                  Bank Recurring Deposit (RD)
                </Link>
              </li>
              <li>
                <Link to="/calculators/sip" className="hover:text-body transition-colors">
                  Systematic Investment Plan (SIP)
                </Link>
              </li>
              <li>
                <Link to="/calculators/ppf" className="hover:text-body transition-colors">
                  Public Provident Fund (PPF)
                </Link>
              </li>
              <li>
                <Link to="/calculators/lumpsum" className="hover:text-body transition-colors">
                  Equity Lumpsum Mutual Funds
                </Link>
              </li>
              <li>
                <Link to="/calculators/nsc" className="hover:text-body inline-flex items-center gap-1.5 transition-colors">
                  <span>NSC & Post Office</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-page border border-border text-muted">Soon</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Reality Check & Tools (span 3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-body uppercase tracking-wider">
              Reality Check & Intelligence
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link to="/compare" className="hover:text-body font-medium text-primary dark:text-indigo-400 inline-flex items-center gap-1 transition-colors">
                  <span>Master Comparator</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/real-returns" className="hover:text-body transition-colors">
                  Real Returns Engine
                </Link>
              </li>
              <li>
                <Link to="/inflation" className="hover:text-body transition-colors">
                  Inflation Erosion Matrix
                </Link>
              </li>
              <li>
                <Link to="/rates" className="hover:text-body transition-colors">
                  Live Rates & Benchmarks
                </Link>
              </li>
              <li>
                <Link to="/advisor" className="hover:text-body inline-flex items-center gap-1.5 transition-colors">
                  <span>AI Portfolio Advisor</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold border border-amber-500/20">Soon</span>
                </Link>
              </li>
              <li>
                <Link to="/learn" className="hover:text-body transition-colors">
                  Tax Handbook & Math
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Methodology (span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-body uppercase tracking-wider">
              Company & Legal
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link to="/about" className="hover:text-body transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/data-sources" className="hover:text-body transition-colors">
                  Data Sources & Audit
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-body transition-colors">
                  Regulatory Disclosures
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-body transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-body transition-colors">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Prominent Statutory Educational Disclaimer */}
        <div className="p-5 rounded-card bg-page border border-border space-y-2">
          <div className="flex items-center gap-2 text-primary dark:text-indigo-400 font-semibold text-sm">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Statutory Educational Disclaimer</span>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            GrowWise is an educational tool, not a SEBI-registered advisor. Calculations are illustrative. Rates are illustrative defaults unless marked as notified (e.g. PPF). Market investments are subject to risk. Past performance does not guarantee future returns. Verify with a qualified financial advisor before investing.
          </p>
        </div>

        {/* Bottom Attribution Bar */}
        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>© 2026 GrowWise India Financial Technologies Pvt Ltd. All rights reserved.</span>
          </div>

          <div className="flex items-center space-x-4">
            <span>Designed for Indian Retail Investors</span>
            <span>•</span>
            <span>Precision Compound Math</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
