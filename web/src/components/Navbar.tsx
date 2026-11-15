import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  TrendingUp,
  Sparkles,
  Languages,
  Menu,
  X,
  User as UserIcon,
  Bookmark,
  Settings,
  LogOut,
  Building2,
  LineChart,
  Coins,
  ArrowRight,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "../store/auth";

export const Navbar: React.FC = () => {
  const [calcOpen, setCalcOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCalcOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on route change
  useEffect(() => {
    setCalcOpen(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  // Calculators categorized for mega-menu
  const safeFixedCalculators = [
    { name: "Bank FD Calculator", desc: "Cumulative & quarterly payout", href: "/calculators/fd", badge: "7.10% avg" },
    { name: "Bank RD Calculator", desc: "Monthly compounding matrix", href: "/calculators/rd", badge: "6.80% avg" },
    { name: "Govt PPF", desc: "Section 80C EEE exemption", href: "/calculators/ppf", badge: "7.10% notified" },
    { name: "NSC & Post Office", desc: "5-year sovereign post accrual", href: "/calculators/nsc", badge: "Soon" },
    { name: "SCSS & Sukanya", desc: "Senior Citizens & Sukanya", href: "/calculators/scss", badge: "Soon" },
  ];

  const marketCalculators = [
    { name: "Equity SIP", desc: "Disciplined monthly equity", href: "/calculators/sip", badge: "12% avg" },
    { name: "Step-up SIP", desc: "Annual increment corpus", href: "/calculators/step-up-sip", badge: "Soon" },
    { name: "Lumpsum Mutual Funds", desc: "Point-to-point compound wealth", href: "/calculators/lumpsum", badge: "Market-linked" },
    { name: "ELSS Tax Saver", desc: "3-year lock-in with 112A LTCG", href: "/calculators/elss", badge: "Soon" },
    { name: "NPS Retirement", desc: "Tier-1 annuity & lump sum", href: "/calculators/nps", badge: "Soon" },
  ];

  const goldCalculators = [
    { name: "Sovereign Gold Bonds", desc: "2.5% semi-annual + tax-free", href: "/calculators/sgb", badge: "Soon" },
    { name: "Corp & Govt Bonds", desc: "Listed non-convertible debentures", href: "/calculators/bonds", badge: "Soon" },
    { name: "Systematic Withdrawal", desc: "Tax-efficient post-retire cashflow", href: "/calculators/swp", badge: "Soon" },
  ];

  const realityCalculators = [
    { name: "Real Returns Engine", desc: "Net of tax & inflation erosion", href: "/real-returns", badge: "Essential" },
    { name: "Inflation Deflator", desc: "Future cost of Indian Rupee", href: "/inflation", badge: "CPI 6.0%" },
    { name: "CAGR / XIRR Analyzer", desc: "Irregular cashflow diagnostics", href: "/cagr-xirr", badge: "Soon" },
    { name: "Goal Planner", desc: "Education, home & FIRE targets", href: "/goals", badge: "Soon" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur-md transition-colors">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Navbar Row */}
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand Wordmark & Tagline */}
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-control bg-primary text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:bg-primary-hover transition-colors">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline space-x-1">
                  <span className="font-bold text-lg tracking-tight text-body">GrowWise</span>
                  <span className="text-xs font-semibold px-1.5 py-0.2 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    .in
                  </span>
                </div>
                <span className="hidden sm:inline-block text-[10px] text-muted -mt-0.5 tracking-tight">
                  Real returns after tax & inflation
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1">
              {/* Calculators Mega Menu Trigger */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setCalcOpen(!calcOpen)}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                    location.pathname.startsWith("/calculators") || calcOpen
                      ? "text-primary dark:text-indigo-400 font-semibold bg-page"
                      : "text-muted hover:text-body hover:bg-page"
                  }`}
                  aria-expanded={calcOpen}
                >
                  <span>Calculators</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${calcOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Mega-Menu Dropdown (4 Columns) */}
                {calcOpen && (
                  <div className="absolute left-0 mt-2 w-[860px] rounded-card bg-card border border-border shadow-2xl p-6 z-50 animate-in fade-in-50 zoom-in-95">
                    <div className="grid grid-cols-4 gap-6">
                      {/* Column 1: Safe & Fixed */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-1.5 pb-1 border-b border-border text-primary dark:text-indigo-400">
                          <Building2 className="w-4 h-4 text-instrument-fd" />
                          <span className="text-xs font-bold uppercase tracking-wider text-body">
                            Safe & Fixed
                          </span>
                        </div>
                        <div className="flex flex-col space-y-1">
                          {safeFixedCalculators.map((c) => (
                            <Link
                              key={c.href}
                              to={c.href}
                              className="p-2 rounded-control hover:bg-page transition-colors group block"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-body group-hover:text-primary dark:group-hover:text-indigo-400">
                                  {c.name}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-page text-muted border border-border">
                                  {c.badge}
                                </span>
                              </div>
                              <span className="text-[11px] text-muted line-clamp-1">{c.desc}</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Column 2: Market-Linked */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-1.5 pb-1 border-b border-border text-primary dark:text-indigo-400">
                          <LineChart className="w-4 h-4 text-instrument-sip" />
                          <span className="text-xs font-bold uppercase tracking-wider text-body">
                            Market-Linked
                          </span>
                        </div>
                        <div className="flex flex-col space-y-1">
                          {marketCalculators.map((c) => (
                            <Link
                              key={c.href}
                              to={c.href}
                              className="p-2 rounded-control hover:bg-page transition-colors group block"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-body group-hover:text-primary dark:group-hover:text-indigo-400">
                                  {c.name}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-page text-muted border border-border">
                                  {c.badge}
                                </span>
                              </div>
                              <span className="text-[11px] text-muted line-clamp-1">{c.desc}</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Column 3: Gold & Income */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-1.5 pb-1 border-b border-border text-primary dark:text-indigo-400">
                          <Coins className="w-4 h-4 text-amber-500" />
                          <span className="text-xs font-bold uppercase tracking-wider text-body">
                            Gold & Income
                          </span>
                        </div>
                        <div className="flex flex-col space-y-1">
                          {goldCalculators.map((c) => (
                            <Link
                              key={c.href}
                              to={c.href}
                              className="p-2 rounded-control hover:bg-page transition-colors group block"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-body group-hover:text-primary dark:group-hover:text-indigo-400">
                                  {c.name}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-page text-muted border border-border">
                                  {c.badge}
                                </span>
                              </div>
                              <span className="text-[11px] text-muted line-clamp-1">{c.desc}</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Column 4: Reality Check */}
                      <div className="space-y-3 p-3 rounded-card bg-page border border-border">
                        <div className="flex items-center justify-between pb-1 border-b border-border">
                          <span className="text-xs font-bold uppercase tracking-wider text-primary dark:text-indigo-400">
                            Reality Check
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                            Essential
                          </span>
                        </div>
                        <div className="flex flex-col space-y-1">
                          {realityCalculators.map((c) => (
                            <Link
                              key={c.href}
                              to={c.href}
                              className="p-2 rounded-control hover:bg-card transition-colors group block"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-body group-hover:text-primary dark:group-hover:text-indigo-400">
                                  {c.name}
                                </span>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                                  {c.badge}
                                </span>
                              </div>
                              <span className="text-[11px] text-muted line-clamp-1">{c.desc}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom CTA in Mega Menu */}
                    <div className="mt-5 pt-4 border-t border-border flex items-center justify-between bg-page/60 px-4 py-2.5 rounded-control">
                      <span className="text-xs text-muted">
                        Not sure which instrument outperforms net of tax?
                      </span>
                      <Link
                        to="/compare"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary dark:text-indigo-400 hover:underline"
                      >
                        <span>Open Master Comparator</span>
                        <ArrowRight className="w-3.5 h-3.5" />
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
                <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold">
                  Soon
                </span>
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
            <div className="relative group hidden sm:block">
              <button
                type="button"
                disabled
                aria-label="Language selection: Hindi coming soon"
                className="flex items-center space-x-1 px-2.5 py-1.5 rounded-control text-xs font-medium border border-border text-muted opacity-60 cursor-not-allowed bg-page"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>EN / हि</span>
              </button>
              <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-50">
                <span className="whitespace-nowrap px-2.5 py-1 text-xs font-medium text-white bg-slate-900 dark:bg-slate-800 rounded shadow-md">
                  Hindi coming soon
                </span>
                <div className="w-2 h-2 bg-slate-900 dark:bg-slate-800 rotate-45 -mt-1"></div>
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <ThemeToggle />

            {/* Auth Button or User Menu */}
            {isAuthenticated && user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="w-9 h-9 rounded-pill bg-primary text-white dark:bg-indigo-600 flex items-center justify-center font-bold text-xs uppercase shadow-sm hover:opacity-90 transition-opacity"
                  aria-label="User account menu"
                  aria-expanded={userDropdownOpen}
                >
                  {user.name ? user.name.slice(0, 2).toUpperCase() : user.email.slice(0, 2).toUpperCase()}
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-card bg-card border border-border shadow-xl p-2 z-50 animate-in fade-in-50 zoom-in-95">
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-xs font-semibold text-body truncate">
                        {user.name || "Investor Account"}
                      </p>
                      <p className="text-[11px] text-muted truncate">{user.email}</p>
                    </div>

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-3 py-2 rounded-control text-xs font-medium text-body hover:bg-page transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-muted" />
                      <span>Profile & Slabs</span>
                    </Link>

                    <Link
                      to="/profile?tab=scenarios"
                      className="flex items-center gap-2 px-3 py-2 rounded-control text-xs font-medium text-body hover:bg-page transition-colors"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-muted" />
                      <span>Saved Scenarios</span>
                    </Link>

                    <Link
                      to="/profile?tab=preferences"
                      className="flex items-center gap-2 px-3 py-2 rounded-control text-xs font-medium text-body hover:bg-page transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5 text-muted" />
                      <span>Preferences</span>
                    </Link>

                    <div className="my-1 border-t border-border"></div>

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-control text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-control text-xs font-semibold text-white bg-primary hover:bg-primary-hover transition-colors shadow-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="hidden md:inline-flex px-3 py-1.5 rounded-control text-xs font-semibold text-body hover:bg-page border border-border transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-control text-muted hover:text-body hover:bg-page transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Live Rates Benchmark Micro-Strip (Desktop) */}
        <div className="hidden md:flex h-7 items-center justify-between border-t border-border/60 text-[11px] text-muted px-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex w-1.5 h-1.5 rounded-pill bg-emerald-500 animate-pulse"></span>
            <span>Rates as of Oct-Dec 2026 • Verified against RBI, CBDT & Income Tax Department rules</span>
          </div>
          <div className="flex items-center gap-4">
            <span>CPI Benchmark: <strong className="text-body font-semibold">6.0%</strong></span>
            <span>Repo Rate: <strong className="text-body font-semibold">6.50%</strong></span>
            <span>Sec 80C Limit: <strong className="text-body font-semibold">₹1,50,000</strong></span>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-card px-4 pt-4 pb-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="space-y-1">
            <Link
              to="/compare"
              className="block px-3 py-2 rounded-control text-sm font-semibold text-primary dark:text-indigo-400 bg-page"
            >
              Master Comparator
            </Link>
            <Link
              to="/rates"
              className="block px-3 py-2 rounded-control text-sm font-medium text-body hover:bg-page"
            >
              Live Rates & Benchmarks
            </Link>
            <Link
              to="/advisor"
              className="flex items-center justify-between px-3 py-2 rounded-control text-sm font-medium text-body hover:bg-page"
            >
              <span>AI Advisor</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-amber-500/10 text-amber-600 font-semibold">Soon</span>
            </Link>
            <Link
              to="/learn"
              className="block px-3 py-2 rounded-control text-sm font-medium text-body hover:bg-page"
            >
              Learn & Tax Handbook
            </Link>
          </div>

          <div className="pt-2 border-t border-border">
            <p className="px-3 text-xs font-bold text-muted uppercase tracking-wider mb-2">
              Popular Calculators
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/calculators/fd" className="p-2 rounded-control bg-page text-xs font-medium text-body">
                Bank FD
              </Link>
              <Link to="/calculators/rd" className="p-2 rounded-control bg-page text-xs font-medium text-body">
                Bank RD
              </Link>
              <Link to="/calculators/sip" className="p-2 rounded-control bg-page text-xs font-medium text-body">
                Mutual Fund SIP
              </Link>
              <Link to="/calculators/ppf" className="p-2 rounded-control bg-page text-xs font-medium text-body">
                Govt PPF
              </Link>
              <Link to="/real-returns" className="p-2 rounded-control bg-page text-xs font-medium text-body">
                Real Returns
              </Link>
              <Link to="/inflation" className="p-2 rounded-control bg-page text-xs font-medium text-body">
                Inflation Matrix
              </Link>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="pt-2 border-t border-border flex items-center gap-3">
              <Link
                to="/login"
                className="flex-1 py-2 text-center rounded-control text-sm font-semibold text-white bg-primary"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="flex-1 py-2 text-center rounded-control text-sm font-semibold text-body border border-border"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
