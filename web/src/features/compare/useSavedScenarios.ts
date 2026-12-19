import { formatCompactINR } from "@growwise/engine";
import type { CompareShareState } from "../../lib/shareLink";

const STORAGE_KEY = "growwise_saved_scenarios";

export function useSavedScenarios(state: CompareShareState, onNotify: (msg: string) => void) {
  const handleSaveScenario = () => {
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newScenario = {
        id: `scen_${Date.now()}`,
        name: `${state.years}Y: ${formatCompactINR(state.monthly)}/m + ${formatCompactINR(state.lumpsum)}`,
        createdAt: new Date().toISOString(),
        inputs: {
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
          viewMode: state.viewMode,
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify([newScenario, ...existing]));
      onNotify("Scenario saved! View it anytime in your Profile.");
    } catch {
      onNotify("Failed to save scenario to local storage");
    }
  };

  return { handleSaveScenario };
}
