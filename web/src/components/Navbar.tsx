import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, TrendingUp, Sparkles, Languages } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface CalculatorItem {
  name: string;
  href: string;
  badge: string;
  color: string;
}

const calculators: CalculatorItem[] = [
  {
    name: "Fixed Deposit (FD)",
    href: "/calculators/fd",
    badge: "Quarterly Comp.",
    color: "text-instrument-fd",
  },
  {
    name: "Recurring Deposit (RD)",
    href: "/calculators/rd",
    badge: "Quarterly Comp.",
    color: "text-instrument-rd",
  },
  {
    name: "Mutual Fund SIP",
    href: "/calculators/sip",
    badge: "Equity LTCG/STCG",
    color: "text-instrument-sip",
  },
  {
    name: "Equity Lumpsum",
    href: "/calculators/lumpsum",
    badge: "Market-linked",
    color: "text-instrument-lumpsum",
  },
  {
    name: "Public Provident Fund (PPF)",
    href: "/calculators/ppf",
    badge: "100% Tax Free EEE",
    color: "text-instrument-ppf",
  },
];

export const Navbar: React.FC = () => {
  const [calcOpen, setCalcOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCalcOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdown on navigation
  useEffect(() => {
    setCalcOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur-md">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Wordmark */}
        <div className="flex items-center space-x-8">
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-8 h-8 rounded-control bg-primary text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:bg-primary-hover transition-colors">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-bold text-lg tracking-tight text-body">GrowWise</span>
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                INDIA
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {/* Calculators Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCalcOpen(!calcOpen)}
                className={`flex items-center space-x-1 px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                  location.pathname.startsWith("/calculators")
                    ? "text-primary dark:text-indigo-400 font-semibold bg-page"
                    : "text-muted hover:text-body hover:bg-page"
                }`}
                aria-expanded={calcOpen}
              >
                <span>Calculators</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${calcOpen ? "rotate-180" : ""}`}
                />
              </button>

              {calcOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-card bg-card border border-border shadow-lg p-2 z-50 animate-in fade-in-50 zoom-in-95">
                  <div className="text-xs font-semibold text-muted px-3 py-1.5 uppercase tracking-wider">
                    Investment Calculators
                  </div>
                  {calculators.map((calc) => (
                    <Link
                      key={calc.href}
                      to={calc.href}
                      className="flex flex-col px-3 py-2 rounded-control hover:bg-page transition-colors group"
                    >
                      <span className="text-sm font-medium text-body group-hover:text-primary dark:group-hover:text-indigo-400">
                        {calc.name}
                      </span>
                      <span className="text-xs text-muted">{calc.badge}</span>
                    </Link>
                  ))}
                  <div className="border-t border-border mt-2 pt-2">
                    <Link
                      to="/real-returns"
                      className="flex items-center justify-between px-3 py-2 rounded-control hover:bg-page text-sm font-medium text-body"
                    >
                      <span>Real Returns Deep Dive</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400">
                        After-Tax
                      </span>
                    </Link>
                    <Link
                      to="/inflation"
                      className="flex items-center justify-between px-3 py-2 rounded-control hover:bg-page text-sm font-medium text-body"
                    >
                      <span>Inflation Erosion Calculator</span>
                      <span className="text-xs text-amber-600 dark:text-amber-400">
                        ₹ Purchasing
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Compare */}
            <Link
              to="/compare"
              className={`px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                isActive("/compare")
                  ? "text-primary dark:text-indigo-400 font-semibold bg-page"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              Compare
            </Link>

            {/* Live Rates */}
            <Link
              to="/rates"
              className={`px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                isActive("/rates")
                  ? "text-primary dark:text-indigo-400 font-semibold bg-page"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              Live Rates
            </Link>

            {/* AI Advisor */}
            <Link
              to="/advisor"
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                isActive("/advisor")
                  ? "text-primary dark:text-indigo-400 font-semibold bg-page"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>AI Advisor</span>
            </Link>

            {/* Learn */}
            <Link
              to="/learn"
              className={`px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                isActive("/learn")
                  ? "text-primary dark:text-indigo-400 font-semibold bg-page"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              Learn
            </Link>
          </nav>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center space-x-3">
          {/* Disabled Hindi Language Toggle with Tooltip */}
          <div className="relative group">
            <button
              type="button"
              disabled
              aria-label="Language selection"
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-control text-xs font-medium border border-border text-muted opacity-60 cursor-not-allowed bg-page"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>EN / हि</span>
            </button>
            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center">
              <span className="whitespace-nowrap px-2 py-1 text-xs font-medium text-white bg-slate-900 dark:bg-slate-800 rounded shadow-md">
                Hindi coming soon
              </span>
              <div className="w-2 h-2 bg-slate-900 dark:bg-slate-800 rotate-45 -mt-1"></div>
            </div>
          </div>

          {/* Dark Mode Toggle */}
          <ThemeToggle />

          {/* Login Button */}
          <button
            type="button"
            className="px-4 py-1.5 rounded-control text-sm font-semibold text-white bg-primary hover:bg-primary-hover transition-colors shadow-sm"
          >
            Login
          </button>
        </div>
      </div>
    </header>
  );
};
