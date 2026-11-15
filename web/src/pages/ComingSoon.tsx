import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles, ArrowRight, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";

interface ComingSoonProps {
  title?: string;
  description?: string;
}

export const ComingSoon: React.FC<ComingSoonProps> = ({
  title: propTitle,
  description: propDescription,
}) => {
  const location = useLocation();

  // Derive title from pathname if not explicitly provided
  const pathParts = location.pathname.split("/").filter(Boolean);
  const derivedTitle = propTitle || (pathParts.length > 0
    ? pathParts[pathParts.length - 1]
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ") + " Tool"
    : "Module In Development");

  const description =
    propDescription ||
    "We are calibrating this calculator against the latest Finance Act 2024 provisions, RBI compounding mandates, and geometric CPI inflation indices.";

  const activeCalculators = [
    {
      name: "Bank Fixed Deposit (FD)",
      href: "/calculators/fd",
      desc: "Quarterly compounding & slab-based TDS deduction",
      badge: "7.10% avg",
    },
    {
      name: "Recurring Deposit (RD)",
      href: "/calculators/rd",
      desc: "Monthly recurring deposit matrix with exact quarterly credit",
      badge: "6.80% avg",
    },
    {
      name: "Mutual Fund SIP",
      href: "/calculators/sip",
      desc: "Section 112A LTCG (12.5% above ₹1.25L) & 20% STCG",
      badge: "12.0% avg",
    },
    {
      name: "Public Provident Fund (PPF)",
      href: "/calculators/ppf",
      desc: "15-year statutory lock-in & 100% tax-free EEE status",
      badge: "7.10% notified",
    },
  ];

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full text-center space-y-6">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-primary/10 dark:bg-primary-fg/10 text-primary dark:text-indigo-400 border border-primary/20 text-xs font-semibold tracking-wide uppercase">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin-slow" />
          <span>Under Active Development • Phase Roadmap</span>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-body tracking-tight">
            {derivedTitle}
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control font-semibold text-white bg-primary hover:bg-primary-hover transition-colors shadow-sm text-sm"
          >
            <span>Launch Master Comparator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control font-semibold text-body bg-card border border-border hover:bg-page transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>

        {/* Available Alternative Tools */}
        <div className="pt-10 text-left">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-xs font-bold text-muted uppercase tracking-wider">
              Ready & Verified Calculators Available Now
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeCalculators.map((calc) => (
              <Link
                key={calc.href}
                to={calc.href}
                className="group p-4 rounded-card border border-border bg-card hover:border-primary/50 dark:hover:border-indigo-400/50 hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-semibold text-body group-hover:text-primary dark:group-hover:text-indigo-400">
                    {calc.name}
                  </h3>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-pill bg-page text-muted border border-border">
                    {calc.badge}
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed">{calc.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Compliance Footer Note */}
        <div className="flex items-center justify-center gap-2 pt-6 text-xs text-muted">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>All upcoming models conform to FY 2026-27 CBDT tax and inflation frameworks.</span>
        </div>
      </div>
    </div>
  );
};
