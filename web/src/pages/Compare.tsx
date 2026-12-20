import React, { useEffect, useState } from "react";
import { Scale, Check } from "lucide-react";
import { useCompareState } from "../features/compare/useCompareState";
import { useShareLink } from "../features/compare/useShareLink";
import { useSavedScenarios } from "../features/compare/useSavedScenarios";
import { ScenarioActions } from "../features/compare/ScenarioActions";
import { InputPanel } from "../features/compare/InputPanel";
import { InstrumentTiles } from "../features/compare/InstrumentTiles";
import { RealityCheck } from "../features/compare/RealityCheck";
import { ResultsStrip } from "../features/compare/ResultsStrip";
import { BeatsInflationStrip } from "../features/compare/BeatsInflationStrip";
import { buildSummaryText } from "../features/compare/buildSummaryText";
import { GrowthChart } from "../features/compare/GrowthChart";
import { VerdictCard } from "../features/compare/VerdictCard";
import { InstrumentCards } from "../features/compare/InstrumentCards";
import { ComparisonTable } from "../features/compare/ComparisonTable";

export const Compare: React.FC = () => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const state = useCompareState(setToastMessage);
  const { handleShare } = useShareLink(state.shareState, setToastMessage);
  const { handleSaveScenario } = useSavedScenarios(state.shareState, setToastMessage);

  const handleExport = () => {
    window.print();
  };

  const handleCopySummary = async () => {
    const text = buildSummaryText({
      lumpsum: state.lumpsum,
      monthly: state.monthly,
      years: state.years,
      stepUp: state.stepUp,
      taxSlab: state.taxSlab,
      inflation: state.inflation,
      isSenior: state.isSenior,
      selectedInstruments: state.selectedInstruments,
      customRates: state.customRates,
      expenseRatioPct: state.expenseRatioPct,
      defaults: state.defaults,
      calculationResult: state.calculationResult,
      shareUrl: window.location.href,
    });
    try {
      await navigator.clipboard.writeText(text);
      setToastMessage("Summary copied for WhatsApp or email");
    } catch {
      setToastMessage("Could not copy automatically. Please copy manually.");
    }
  };

  const verdict = state.calculationResult.verdict;
  const bestInstResult = state.calculationResult.results[verdict.bestInstrumentId];
  const fdResult = state.calculationResult.results.fd;

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-control bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-2xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-bottom-2"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400 mb-1">
            <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Live Investment Intelligence
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Master Comparator
          </h1>
          <p className="text-sm text-muted mt-1">
            Compare FD, RD, SIP, and PPF on one interactive graph with unified cash flows, post-tax
            deductions, and CPI deflation.
          </p>
        </div>

        <ScenarioActions
          onShare={handleShare}
          onCopySummary={handleCopySummary}
          onSave={handleSaveScenario}
          onExport={handleExport}
          onReset={state.handleResetDefaults}
        />
      </div>

      {/* Main 4:8 Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-6">
          <InputPanel
            lumpsum={state.lumpsum}
            setLumpsum={state.setLumpsum}
            monthly={state.monthly}
            setMonthly={state.setMonthly}
            years={state.years}
            setYears={state.setYears}
            stepUp={state.stepUp}
            setStepUp={state.setStepUp}
            isInputValid={state.isInputValid}
          />

          <InstrumentTiles
            defaults={state.defaults}
            selectedInstruments={state.selectedInstruments}
            customRates={state.customRates}
            expenseRatioPct={state.expenseRatioPct}
            isSenior={state.isSenior}
            onToggleInstrument={state.handleToggleInstrument}
            onRateChange={state.handleCustomRateChange}
            onExpenseRatioChange={state.setExpenseRatioPct}
          />

          <RealityCheck
            taxSlab={state.taxSlab}
            setTaxSlab={state.setTaxSlab}
            inflation={state.inflation}
            setInflation={state.setInflation}
            isSenior={state.isSenior}
            setIsSenior={state.setIsSenior}
            seniorBonus={state.defaults.seniorBonus}
          />
        </aside>

        <section className="lg:col-span-8 space-y-6">
          <BeatsInflationStrip
            selectedInstruments={state.selectedInstruments}
            results={state.calculationResult.results}
          />

          <ResultsStrip
            verdict={verdict}
            bestInstResult={bestInstResult}
            fdResult={fdResult}
            taxSlab={state.taxSlab}
            inflation={state.inflation}
          />

          <GrowthChart
            chartData={state.chartData}
            years={state.years}
            viewMode={state.viewMode}
            setViewMode={state.setViewMode}
            selectedInstruments={state.selectedInstruments}
            inflation={state.inflation}
            taxSlab={state.taxSlab}
          />

          <VerdictCard
            calculationResult={state.calculationResult}
            bestInstResult={bestInstResult}
            fdResult={fdResult}
            selectedInstruments={state.selectedInstruments}
            customRates={state.customRates}
            isSenior={state.isSenior}
            defaults={state.defaults}
            expenseRatioPct={state.expenseRatioPct}
            taxSlab={state.taxSlab}
            inflation={state.inflation}
            stepUp={state.stepUp}
          />

          <InstrumentCards
            selectedInstruments={state.selectedInstruments}
            results={state.calculationResult.results}
            viewMode={state.viewMode}
            taxSlab={state.taxSlab}
          />

          <ComparisonTable
            chartData={state.chartData}
            selectedInstruments={state.selectedInstruments}
            viewMode={state.viewMode}
            results={state.calculationResult.results}
          />
        </section>
      </div>
    </div>
  );
};
