import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { compare, getDefaultRates } from "@growwise/engine";
import type { CompareResult } from "@growwise/engine";
import { loadUserPreferences } from "../../lib/preferences";
import { decodeCompareState } from "../../lib/shareLink";
import type { CompareViewMode } from "../../lib/shareLink";

export type { CompareViewMode };

export interface CompareChartRow {
  year: number;
  label: string;
  invested: number;
  fd: number;
  rd: number;
  sip: number;
  ppf: number;
  sipRange: [number, number];
  raw: {
    fd: CompareResult["results"]["fd"]["series"][number] | undefined;
    rd: CompareResult["results"]["rd"]["series"][number] | undefined;
    sip: CompareResult["results"]["sip"]["series"][number] | undefined;
    ppf: CompareResult["results"]["ppf"]["series"][number] | undefined;
  };
}

export function useCompareState(onNotify: (msg: string) => void) {
  const [searchParams] = useSearchParams();
  const defaults = useMemo(() => getDefaultRates(), []);
  const savedPrefs = useMemo(() => loadUserPreferences(), []);
  const initial = useMemo(() => decodeCompareState(searchParams, savedPrefs), [searchParams, savedPrefs]);

  const [lumpsum, setLumpsum] = useState<number>(initial.lumpsum);
  const [monthly, setMonthly] = useState<number>(initial.monthly);
  const [years, setYears] = useState<number>(initial.years);
  const [stepUp, setStepUp] = useState<number>(initial.stepUp);
  const [taxSlab, setTaxSlab] = useState<number>(initial.taxSlab);
  const [inflation, setInflation] = useState<number>(initial.inflation);
  const [isSenior, setIsSenior] = useState<boolean>(initial.isSenior);
  const [selectedInstruments, setSelectedInstruments] = useState<string[]>(
    initial.selectedInstruments
  );
  const [customRates, setCustomRates] = useState<Record<string, number>>(initial.customRates);
  const [expenseRatioPct, setExpenseRatioPct] = useState<number>(initial.expenseRatioPct);
  const [viewMode, setViewMode] = useState<CompareViewMode>(initial.viewMode);

  const isInputValid = lumpsum > 0 || monthly > 0;

  const calculationResult: CompareResult = useMemo(
    () =>
      compare({
        initialLumpsum: lumpsum,
        monthlyDeposit: monthly,
        tenureMonths: Math.max(1, years) * 12,
        stepUpPercentage: stepUp,
        annualInflationRate: inflation,
        investorTaxSlabRate: taxSlab,
        isSeniorCitizen: isSenior,
        selectedInstruments,
        customRates,
        expenseRatioPct,
      }),
    [
      lumpsum,
      monthly,
      years,
      stepUp,
      inflation,
      taxSlab,
      isSenior,
      selectedInstruments,
      customRates,
      expenseRatioPct,
    ]
  );

  const chartData = useMemo<CompareChartRow[]>(() => {
    const data: CompareChartRow[] = [];
    const results = calculationResult.results;
    const sipSeries = results.sip?.series || [];
    const fdSeries = results.fd?.series || [];
    const rdSeries = results.rd?.series || [];
    const ppfSeries = results.ppf?.series || [];
    const sipBands = results.sip?.scenarioBands;

    const pick = (pt?: { headlineValue: number; postTaxValue: number; realValue: number }) => {
      if (!pt) return 0;
      if (viewMode === "nominal") return pt.headlineValue;
      if (viewMode === "taxed") return pt.postTaxValue;
      return pt.realValue;
    };

    const safeYears = Math.max(1, years);
    for (let y = 0; y <= safeYears; y++) {
      const idx = y * 12;
      const fdPt = fdSeries[idx];
      const rdPt = rdSeries[idx];
      const sipPt = sipSeries[idx];
      const ppfPt = ppfSeries[idx];
      const consPt = sipBands?.conservative[idx];
      const optPt = sipBands?.optimistic[idx];

      data.push({
        year: y,
        label: y === 0 ? "Start" : `Yr ${y}`,
        invested: sipPt?.invested ?? fdPt?.invested ?? rdPt?.invested ?? ppfPt?.invested ?? 0,
        fd: pick(fdPt),
        rd: pick(rdPt),
        sip: pick(sipPt),
        ppf: pick(ppfPt),
        sipRange: [pick(consPt), pick(optPt)],
        raw: { fd: fdPt, rd: rdPt, sip: sipPt, ppf: ppfPt },
      });
    }
    return data;
  }, [calculationResult, years, viewMode]);

  const handleToggleInstrument = (inst: string) => {
    setSelectedInstruments((prev) => {
      if (prev.includes(inst)) {
        return prev.length > 1 ? prev.filter((i) => i !== inst) : prev;
      }
      return [...prev, inst];
    });
  };

  const handleCustomRateChange = (inst: string, val: number) => {
    if (!Number.isFinite(val)) return;
    setCustomRates((prev) => ({
      ...prev,
      [inst]: Math.max(0, Math.min(35, val)),
    }));
  };

  const handleResetDefaults = () => {
    setLumpsum(0);
    setMonthly(10000);
    setYears(10);
    setStepUp(10);
    setTaxSlab(0.3);
    setInflation(defaults.inflation);
    setIsSenior(false);
    setSelectedInstruments(["fd", "rd", "sip", "ppf"]);
    setCustomRates({
      fd: defaults.rates.fd,
      rd: defaults.rates.rd,
      sip: defaults.rates.sip,
      ppf: defaults.rates.ppf,
    });
    setExpenseRatioPct(defaults.expenseRatioDefaults.direct);
    setViewMode("real");
    onNotify("Reset all parameters to default illustrative values");
  };

  const shareState = useMemo(
    () => ({
      lumpsum,
      monthly,
      years,
      stepUp,
      taxSlab,
      inflation,
      isSenior,
      selectedInstruments,
      customRates,
      expenseRatioPct,
      viewMode,
    }),
    [
      lumpsum,
      monthly,
      years,
      stepUp,
      taxSlab,
      inflation,
      isSenior,
      selectedInstruments,
      customRates,
      expenseRatioPct,
      viewMode,
    ]
  );

  return {
    defaults,
    lumpsum,
    setLumpsum,
    monthly,
    setMonthly,
    years,
    setYears,
    stepUp,
    setStepUp,
    taxSlab,
    setTaxSlab,
    inflation,
    setInflation,
    isSenior,
    setIsSenior,
    selectedInstruments,
    customRates,
    expenseRatioPct,
    setExpenseRatioPct,
    viewMode,
    setViewMode,
    isInputValid,
    calculationResult,
    chartData,
    shareState,
    handleToggleInstrument,
    handleCustomRateChange,
    handleResetDefaults,
  };
}
