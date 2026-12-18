import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  User as UserIcon,
  Bookmark,
  Sliders,
  Bell,
  Lock,
  LogOut,
  ArrowRight,
  Trash2,
  Download,
  AlertTriangle,
  Check,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../store/auth";
import {
  getDefaultRates,
  formatCompactINR,
  compare,
} from "@growwise/engine";

interface SavedScenario {
  id: string;
  name: string;
  createdAt: string;
  inputs: {
    lumpsum: number;
    monthly: number;
    years: number;
    stepUp?: number;
    taxSlab?: number;
    inflation?: number;
    senior?: boolean;
    selectedInstruments?: string[];
    customRates?: Record<string, number>;
  };
}

export const Profile: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const defaults = useMemo(() => getDefaultRates(), []);

  // 1. Saved Scenarios State
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => {
    try {
      const raw = localStorage.getItem("growwise_saved_scenarios");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // 2. Preferences State
  const [prefTaxSlab, setPrefTaxSlab] = useState<number>(() => {
    const saved = localStorage.getItem("growwise_default_tax_slab");
    return saved !== null ? Number(saved) : 0.3;
  });

  const [prefSenior, setPrefSenior] = useState<boolean>(() => {
    return localStorage.getItem("growwise_default_senior") === "true";
  });

  const [prefInflation, setPrefInflation] = useState<number>(() => {
    const saved = localStorage.getItem("growwise_default_inflation");
    return saved !== null ? Number(saved) : defaults.inflation;
  });

  const [prefCurrency, setPrefCurrency] = useState<"compact" | "full">(() => {
    return (localStorage.getItem("growwise_default_currency") as "compact" | "full") || "compact";
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showWipeModal, setShowWipeModal] = useState<boolean>(false);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleTabChange = (tabName: string) => {
    setSearchParams({ tab: tabName }, { replace: true });
  };

  // Delete scenario
  const handleDeleteScenario = (id: string) => {
    const updated = scenarios.filter((s) => s.id !== id);
    setScenarios(updated);
    localStorage.setItem("growwise_saved_scenarios", JSON.stringify(updated));
    setToastMessage("Scenario deleted successfully");
  };

  // Save Preferences
  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("growwise_default_tax_slab", prefTaxSlab.toString());
    localStorage.setItem("growwise_default_senior", prefSenior.toString());
    localStorage.setItem("growwise_default_inflation", prefInflation.toString());
    localStorage.setItem("growwise_default_currency", prefCurrency);
    setToastMessage("Preferences saved successfully!");
  };

  // Download all user data as JSON
  const handleDownloadData = () => {
    const dump: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("growwise_")) {
        try {
          dump[key] = JSON.parse(localStorage.getItem(key) || "");
        } catch {
          dump[key] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `growwise-investor-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToastMessage("Data backup file downloaded.");
  };

  // Wipe all local data and logout
  const handleWipeData = () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("growwise_")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    logout();
    setShowWipeModal(false);
    navigate("/");
  };

  // User details
  const userName = user?.name || user?.email.split("@")[0] || "Investor Account";
  const userInitials = userName.slice(0, 2).toUpperCase();
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : "Active Member";

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-control bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-2xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Confirmation Modal for Data Wipe */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-card border border-border bg-card shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-body">Erase All Local Data?</h3>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              This action will permanently delete all your saved scenarios, custom tax slabs, and session tokens stored in this browser under the Digital Personal Data Protection (DPDP) Act. You will be logged out immediately.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowWipeModal(false)}
                className="px-4 py-2 rounded-control text-xs font-semibold text-body hover:bg-page border border-border transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleWipeData}
                className="px-4 py-2 rounded-control text-xs font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm"
              >
                Confirm Wipe &amp; Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Profile Strip */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-extrabold text-xl shadow-md border-2 border-primary/20">
            {userInitials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-body">{userName}</h1>
              <span className="px-2 py-0.5 rounded-pill bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] border border-emerald-500/20">
                Verified Session
              </span>
            </div>
            <p className="text-xs text-muted">{user?.email} • Member since {memberSince}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/compare"
            className="px-4 py-2 rounded-control text-xs font-semibold text-white bg-primary hover:bg-primary-hover shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <span>Master Comparator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-2 rounded-control text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Profile Layout: Left Navigation + Right Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Tabs Menu (3 cols) */}
        <aside className="lg:col-span-3 space-y-4">
          <nav className="rounded-card border border-border bg-card p-2 shadow-sm space-y-1">
            <button
              type="button"
              onClick={() => handleTabChange("overview")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-control text-xs font-semibold transition-colors ${
                activeTab === "overview"
                  ? "bg-primary text-white shadow-xs"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4" />
                <span>Overview</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("scenarios")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-control text-xs font-semibold transition-colors ${
                activeTab === "scenarios"
                  ? "bg-primary text-white shadow-xs"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4" />
                <span>Saved Scenarios</span>
              </div>
              <span className={`px-1.5 py-0.2 rounded-pill text-[10px] ${
                activeTab === "scenarios" ? "bg-white/20 text-white" : "bg-page text-muted border border-border"
              }`}>
                {scenarios.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("preferences")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-control text-xs font-semibold transition-colors ${
                activeTab === "preferences"
                  ? "bg-primary text-white shadow-xs"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4" />
                <span>Tax &amp; Preferences</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("notifications")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-control text-xs font-semibold transition-colors ${
                activeTab === "notifications"
                  ? "bg-primary text-white shadow-xs"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                <span>Rate &amp; Rule Alerts</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.2 rounded-pill bg-amber-500/10 text-amber-600 font-semibold">
                Soon
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("privacy")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-control text-xs font-semibold transition-colors ${
                activeTab === "privacy"
                  ? "bg-primary text-white shadow-xs"
                  : "text-muted hover:text-body hover:bg-page"
              }`}
            >
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>Privacy &amp; Data Vault</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </nav>

          {/* Quick Regulatory Badge */}
          <div className="p-4 rounded-card bg-page border border-border space-y-2 text-xs text-muted">
            <div className="flex items-center gap-1.5 font-bold text-body">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>DPDP Act 2023 Compliant</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Your financial calculations execute strictly in your local browser sandbox.
            </p>
          </div>
        </aside>

        {/* Right Active Tab Content (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6 animate-in fade-in-50">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                    Saved Simulations
                  </span>
                  <div className="text-2xl font-bold text-body tabular-nums">
                    {scenarios.length}
                  </div>
                  <span className="text-xs text-muted">Archived comparison runs</span>
                </div>

                <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                    Default Tax Slab
                  </span>
                  <div className="text-2xl font-bold text-primary dark:text-indigo-400 tabular-nums">
                    {(prefTaxSlab * 100).toFixed(0)}% Slab
                  </div>
                  <span className="text-xs text-muted">{(prefTaxSlab * 1.04 * 100).toFixed(1)}% with cess</span>
                </div>

                <div className="p-5 rounded-card border border-border bg-card shadow-sm space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                    Inflation Assumption
                  </span>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
                    {prefInflation.toFixed(1)}% / yr
                  </div>
                  <span className="text-xs text-muted">CPI long-term benchmark</span>
                </div>
              </div>

              {/* Recent Saved Scenarios Snapshot */}
              <div className="rounded-card border border-border bg-card p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <h3 className="text-sm font-bold text-body uppercase tracking-wider">
                    Recent Saved Scenarios
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleTabChange("scenarios")}
                    className="text-xs font-semibold text-primary dark:text-indigo-400 hover:underline"
                  >
                    View All ({scenarios.length}) →
                  </button>
                </div>

                {scenarios.length === 0 ? (
                  <div className="text-center py-8 space-y-3">
                    <Bookmark className="w-8 h-8 text-muted mx-auto" />
                    <p className="text-xs text-muted">No saved simulations yet.</p>
                    <Link
                      to="/compare"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-primary text-white text-xs font-semibold"
                    >
                      <span>Create your first comparison</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scenarios.slice(0, 3).map((scen) => (
                      <div
                        key={scen.id}
                        className="p-3.5 rounded-control bg-page border border-border flex items-center justify-between gap-4"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-body">{scen.name}</h4>
                          <span className="text-[11px] text-muted">
                            Saved on {new Date(scen.createdAt).toLocaleDateString("en-IN")} • {scen.inputs.years} Years
                          </span>
                        </div>
                        <Link
                          to={`/compare?lumpsum=${scen.inputs.lumpsum}&monthly=${scen.inputs.monthly}&years=${scen.inputs.years}&stepUp=${scen.inputs.stepUp || 0}&taxSlab=${scen.inputs.taxSlab || 0.3}&inflation=${scen.inputs.inflation || 6}&senior=${scen.inputs.senior || false}`}
                          className="px-3 py-1.5 rounded-control bg-card border border-border hover:border-primary text-xs font-semibold text-body transition-colors shrink-0"
                        >
                          Load in Comparator
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SAVED SCENARIOS */}
          {activeTab === "scenarios" && (
            <div className="space-y-6 animate-in fade-in-50">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div>
                  <h3 className="text-base font-bold text-body">Saved Comparison Scenarios</h3>
                  <p className="text-xs text-muted">
                    Restore and inspect your previous simulation runs with full cash flows and tax parameters
                  </p>
                </div>
                <Link
                  to="/compare"
                  className="px-3 py-1.5 rounded-control bg-primary text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <span>New Comparison</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {scenarios.length === 0 ? (
                <div className="p-10 rounded-card border border-border bg-card text-center space-y-4">
                  <Bookmark className="w-10 h-10 text-muted mx-auto" />
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-body">No Saved Scenarios Found</h4>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Run any comparison in the Master Comparator and click &ldquo;Save&rdquo; to store it locally here.
                    </p>
                  </div>
                  <Link
                    to="/compare"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control bg-primary text-white font-semibold text-xs shadow-sm"
                  >
                    <span>Launch Master Comparator</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scenarios.map((scen) => {
                    const url = `/compare?lumpsum=${scen.inputs.lumpsum}&monthly=${scen.inputs.monthly}&years=${scen.inputs.years}&stepUp=${scen.inputs.stepUp || 0}&taxSlab=${scen.inputs.taxSlab || 0.3}&inflation=${scen.inputs.inflation || 6}&senior=${scen.inputs.senior || false}`;

                    // Compute dynamic verdict for the card.
                    // Scenarios come from localStorage and can be hand-edited or
                    // imported, so every figure is clamped before it reaches the
                    // engine, which rejects out-of-range input.
                    const res = compare({
                      initialLumpsum: Math.max(0, Number(scen.inputs.lumpsum) || 0),
                      monthlyDeposit: Math.max(0, Number(scen.inputs.monthly) || 0),
                      tenureMonths: Math.min(50, Math.max(1, Number(scen.inputs.years) || 1)) * 12,
                      stepUpPercentage: Math.min(100, Math.max(0, Number(scen.inputs.stepUp) || 0)),
                      annualInflationRate: Math.min(
                        100,
                        Math.max(-50, Number(scen.inputs.inflation) || defaults.inflation)
                      ),
                      investorTaxSlabRate: Math.min(
                        1,
                        Math.max(0, Number(scen.inputs.taxSlab) || 0.3)
                      ),
                      isSeniorCitizen: scen.inputs.senior || false,
                      selectedInstruments: ["fd", "sip", "ppf", "rd"],
                    });

                    const winnerLabel = res.results[res.verdict.bestInstrumentId]?.label || "Equity SIP";
                    const winnerReal = res.verdict.bestRealValue;

                    return (
                      <div
                        key={scen.id}
                        className="p-5 rounded-card border border-border bg-card shadow-sm space-y-4 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-body">{scen.name}</h4>
                              <span className="text-[10px] text-muted">
                                Saved {new Date(scen.createdAt).toLocaleDateString("en-IN")}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteScenario(scen.id)}
                              className="p-1.5 rounded text-muted hover:text-red-600 hover:bg-red-500/10 transition-colors"
                              title="Delete Scenario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="p-3 rounded-control bg-page border border-border space-y-1.5 text-xs">
                            <div className="flex justify-between text-muted">
                              <span>Inputs:</span>
                              <strong className="text-body font-semibold">
                                {formatCompactINR(scen.inputs.monthly)}/m + {formatCompactINR(scen.inputs.lumpsum)}
                              </strong>
                            </div>
                            <div className="flex justify-between text-muted">
                              <span>Horizon:</span>
                              <strong className="text-body font-semibold">{scen.inputs.years} Years</strong>
                            </div>
                            <div className="flex justify-between items-center pt-1 border-t border-border">
                              <span className="text-emerald-600 font-semibold">Top Wealth Generator:</span>
                              <strong className="text-emerald-600 font-extrabold tabular-nums">
                                {winnerLabel} ({formatCompactINR(winnerReal)})
                              </strong>
                            </div>
                          </div>
                        </div>

                        <Link
                          to={url}
                          className="w-full py-2 rounded-control bg-primary text-white text-xs font-semibold text-center hover:bg-primary-hover transition-colors shadow-sm inline-flex items-center justify-center gap-1"
                        >
                          <span>Load in Comparator</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PREFERENCES */}
          {activeTab === "preferences" && (
            <div className="space-y-6 animate-in fade-in-50">
              <div className="pb-3 border-b border-border">
                <h3 className="text-base font-bold text-body">Simulation &amp; Tax Preferences</h3>
                <p className="text-xs text-muted">
                  Configure default tax slabs and inflation indices for new comparison sessions
                </p>
              </div>

              <form onSubmit={handleSavePreferences} className="space-y-5 rounded-card border border-border bg-card p-6 shadow-sm">
                {/* Default Tax Slab */}
                <div className="space-y-1.5">
                  <label htmlFor="pref-tax-slab" className="text-xs font-semibold text-body">
                    Default Marginal Tax Bracket
                  </label>
                  <select
                    id="pref-tax-slab"
                    value={prefTaxSlab}
                    onChange={(e) => setPrefTaxSlab(Number(e.target.value))}
                    className="w-full text-xs font-medium py-2 px-3 rounded-control border border-border bg-page text-body focus:outline-none focus:border-primary"
                  >
                    <option value={0.0}>0% Slab (Zero tax)</option>
                    <option value={0.05}>5% Slab (5.2% with cess)</option>
                    <option value={0.1}>10% Slab (10.4% with cess)</option>
                    <option value={0.15}>15% Slab (15.6% with cess)</option>
                    <option value={0.2}>20% Slab (20.8% with cess)</option>
                    <option value={0.3}>30% Slab (31.2% with cess)</option>
                  </select>
                </div>

                {/* Senior Citizen Toggle */}
                <div className="flex items-center justify-between p-3 rounded-control bg-page border border-border">
                  <div>
                    <span className="text-xs font-semibold text-body block">Senior Citizen Status (≥ 60)</span>
                    <span className="text-[10px] text-muted">Autofills senior bonus (+0.50%) on FD &amp; RD</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefSenior}
                      onChange={(e) => setPrefSenior(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {/* Default Inflation Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-body">
                      Default Inflation Benchmark (CPI)
                    </label>
                    <span className="text-xs font-bold text-red-600 tabular-nums">
                      {prefInflation.toFixed(1)}% / yr
                    </span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    step="0.5"
                    value={prefInflation}
                    onChange={(e) => setPrefInflation(Number(e.target.value))}
                    className="w-full accent-red-600 h-1.5 bg-page rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted">
                    <span>2% (Target)</span>
                    <span>6% (Benchmark)</span>
                    <span>10% (Elevated)</span>
                  </div>
                </div>

                {/* Currency Display Preference */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-body block">
                    Currency Formatting Preference
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPrefCurrency("compact")}
                      className={`p-3 text-left rounded-control border text-xs font-medium transition-colors ${
                        prefCurrency === "compact"
                          ? "border-primary bg-primary/5 font-bold"
                          : "border-border bg-page text-muted"
                      }`}
                    >
                      <span>Compact Notation</span>
                      <strong className="block text-body mt-0.5">₹1.25 Cr / ₹10 L</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrefCurrency("full")}
                      className={`p-3 text-left rounded-control border text-xs font-medium transition-colors ${
                        prefCurrency === "full"
                          ? "border-primary bg-primary/5 font-bold"
                          : "border-border bg-page text-muted"
                      }`}
                    >
                      <span>Full Indian Grouping</span>
                      <strong className="block text-body mt-0.5">₹1,25,00,000</strong>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-control bg-primary text-white font-semibold text-xs shadow-sm hover:bg-primary-hover transition-colors"
                >
                  Save Preferences
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="space-y-6 animate-in fade-in-50">
              <div className="pb-3 border-b border-border">
                <h3 className="text-base font-bold text-body">Rate &amp; Rule Alerts</h3>
                <p className="text-xs text-muted">
                  Stay informed when government notifications or tax regimes shift
                </p>
              </div>

              <div className="rounded-card border border-border bg-card p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between p-3.5 rounded-control bg-page border border-border opacity-60">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-body block">Quarterly Small Savings Rate Revisions</span>
                    <span className="text-[11px] text-muted">Receive alerts when Ministry of Finance revises PPF, Sukanya, or SCSS rates</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-pill bg-card border border-border text-muted font-semibold">
                    Coming Soon
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-control bg-page border border-border opacity-60">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-body block">RBI Repo Rate &amp; FD Benchmark Updates</span>
                    <span className="text-[11px] text-muted">Quarterly updates on commercial bank fixed deposit averages</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-pill bg-card border border-border text-muted font-semibold">
                    Coming Soon
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-control bg-page border border-border opacity-60">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-body block">Advance Tax &amp; TDS Filing Reminders</span>
                    <span className="text-[11px] text-muted">Quarterly Section 194A TDS and advance tax milestone reminders</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-pill bg-card border border-border text-muted font-semibold">
                    Coming Soon
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PRIVACY & DATA VAULT */}
          {activeTab === "privacy" && (
            <div className="space-y-6 animate-in fade-in-50">
              <div className="pb-3 border-b border-border">
                <h3 className="text-base font-bold text-body">Privacy &amp; Data Ownership</h3>
                <p className="text-xs text-muted">
                  Under the Digital Personal Data Protection (DPDP) Act 2023, you own 100% of your data
                </p>
              </div>

              <div className="rounded-card border border-border bg-card p-6 shadow-sm space-y-6">
                {/* Download Data */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-control bg-page border border-border">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-body">Export My Simulation Data</h4>
                    <p className="text-[11px] text-muted">
                      Download a complete JSON file containing your saved scenarios, preferences, and session tokens.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadData}
                    className="px-4 py-2 rounded-control bg-card border border-border hover:border-primary text-xs font-semibold text-body inline-flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-muted" />
                    <span>Download JSON</span>
                  </button>
                </div>

                {/* Wipe Data */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-control bg-red-500/5 border border-red-500/20">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-red-600 dark:text-red-400">
                      Erase All Local Storage &amp; Sign Out
                    </h4>
                    <p className="text-[11px] text-muted">
                      Permanently wipe all stored scenarios, preferences, and authentication tokens from this browser.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowWipeModal(true)}
                    className="px-4 py-2 rounded-control bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors shadow-sm shrink-0"
                  >
                    Wipe All Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
