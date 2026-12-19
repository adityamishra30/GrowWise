import React from "react";
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Info } from "lucide-react";
import { formatCompactINR, formatINR } from "@growwise/engine";
import type { CalculationResult } from "@growwise/engine";
import type { CompareChartRow, CompareViewMode } from "./useCompareState";

export interface GrowthChartProps {
  chartData: CompareChartRow[];
  years: number;
  viewMode: CompareViewMode;
  setViewMode: (mode: CompareViewMode) => void;
  selectedInstruments: string[];
  inflation: number;
  taxSlab: number;
}

const VIEW_MODE_TITLES: Record<CompareViewMode, string> = {
  nominal: "Headline Value",
  taxed: "After-Tax Value",
  real: "Real Value",
};

const VIEW_MODE_SUBTITLES: Record<CompareViewMode, string> = {
  nominal: "Interactive multi-line trajectory showing pre-tax nominal values",
  taxed: "Interactive multi-line trajectory net of applicable income tax",
  real: "Interactive multi-line trajectory comparing actual purchasing power",
};

export const GrowthChart: React.FC<GrowthChartProps> = ({
  chartData,
  years,
  viewMode,
  setViewMode,
  selectedInstruments,
  inflation,
  taxSlab,
}) => {
  return (
    <div className="rounded-card border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
      {/* Chart Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 data-testid="growth-chart-title" className="text-base sm:text-lg font-bold text-body">
            {VIEW_MODE_TITLES[viewMode]} Over {years} Years
          </h2>
          <p className="text-xs text-muted">{VIEW_MODE_SUBTITLES[viewMode]}</p>
        </div>

        {/* View Switcher: Headline | After-Tax | Real */}
        <div
          className="flex items-center p-1 rounded-control bg-page border border-border self-start sm:self-auto"
          role="group"
          aria-label="Chart value view mode"
        >
          <button
            type="button"
            aria-pressed={viewMode === "nominal"}
            onClick={() => setViewMode("nominal")}
            className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
              viewMode === "nominal"
                ? "bg-card text-body shadow-xs"
                : "text-muted hover:text-body"
            }`}
          >
            Headline
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "taxed"}
            onClick={() => setViewMode("taxed")}
            className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
              viewMode === "taxed"
                ? "bg-card text-body shadow-xs"
                : "text-muted hover:text-body"
            }`}
          >
            After Tax
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "real"}
            onClick={() => setViewMode("real")}
            className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
              viewMode === "real" ? "bg-primary text-white shadow-xs" : "text-muted hover:text-body"
            }`}
          >
            Real (Today&apos;s ₹)
          </button>
        </div>
      </div>

      {/* Chart Legend with Token Swatches */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        {selectedInstruments.includes("fd") && (
          <div className="flex items-center gap-1.5 text-body">
            <span className="w-3.5 h-1 bg-instrument-fd rounded-full" aria-hidden="true"></span>
            <span className="font-semibold">Bank FD</span>
          </div>
        )}
        {selectedInstruments.includes("rd") && (
          <div className="flex items-center gap-1.5 text-body">
            <span
              className="w-3.5 h-0.5 border-t-2 border-dashed border-instrument-rd"
              aria-hidden="true"
            ></span>
            <span className="font-semibold">Bank RD</span>
          </div>
        )}
        {selectedInstruments.includes("sip") && (
          <div className="flex items-center gap-1.5 text-body">
            <span className="w-3.5 h-1 bg-instrument-sip rounded-full" aria-hidden="true"></span>
            <span className="font-bold text-green-700 dark:text-green-400">
              Equity SIP (± Scenario Band)
            </span>
          </div>
        )}
        {selectedInstruments.includes("ppf") && (
          <div className="flex items-center gap-1.5 text-body">
            <span
              className="w-3.5 h-0.5 border-t-2 border-dotted border-instrument-ppf"
              aria-hidden="true"
            ></span>
            <span className="font-semibold">Govt PPF</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-muted">
          <span
            className="w-3.5 h-0.5 border-t border-dashed border-slate-400"
            aria-hidden="true"
          ></span>
          <span>Invested Baseline</span>
        </div>
      </div>

      {/* Recharts Dual Axis / Growth Race Chart */}
      <div className="w-full h-[360px] select-none pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis dataKey="label" stroke="#94a3b8" tick={{ fontSize: 11, fill: "#64748b" }} />
            <YAxis
              stroke="#94a3b8"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickFormatter={(val) => formatCompactINR(val)}
              width={65}
            />
            <Tooltip
              content={
                <CustomChartTooltip viewMode={viewMode} inflation={inflation} taxSlab={taxSlab} />
              }
            />

            {/* Shaded SIP Scenario Dispersion Band */}
            {selectedInstruments.includes("sip") && (
              <Area
                type="monotone"
                dataKey="sipRange"
                fill="#16A34A"
                fillOpacity={0.12}
                stroke="none"
                isAnimationActive={false}
              />
            )}

            {/* Baseline: Invested Principal */}
            <Line
              type="monotone"
              dataKey="invested"
              stroke="#64748B"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={false}
            />

            {/* Instrument Lines */}
            {selectedInstruments.includes("fd") && (
              <Line
                type="monotone"
                dataKey="fd"
                stroke="#2563EB"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {selectedInstruments.includes("rd") && (
              <Line
                type="monotone"
                dataKey="rd"
                stroke="#0D9488"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive={false}
              />
            )}

            {selectedInstruments.includes("ppf") && (
              <Line
                type="monotone"
                dataKey="ppf"
                stroke="#7C3AED"
                strokeWidth={2}
                strokeDasharray="8 3 2 3"
                dot={false}
                isAnimationActive={false}
              />
            )}

            {selectedInstruments.includes("sip") && (
              <Line
                type="monotone"
                dataKey="sip"
                stroke="#16A34A"
                strokeWidth={3}
                dot={{ r: 3.5, fill: "#16A34A", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* SEBI Statutory Notice Banner Under Chart */}
      <div className="p-3.5 rounded-control bg-amber-500/10 border border-amber-500/20 text-body flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-muted leading-relaxed">
          <strong className="text-body font-semibold">SEBI Statutory Notice:</strong> Mutual fund
          investments are subject to market risks. Read all scheme-related documents carefully. 12%
          is an editable illustrative assumption and is not a promised or guaranteed return. Equity
          market returns may fluctuate and can be negative in the short term.
        </div>
      </div>
    </div>
  );
};

// ================= CUSTOM RECHARTS TOOLTIP =================
interface TooltipPayloadItem {
  name: string;
  value: number;
  dataKey: string;
  color: string;
  payload: {
    year: number;
    label: string;
    invested: number;
    raw: {
      fd?: CalculationResult["series"][0];
      rd?: CalculationResult["series"][0];
      sip?: CalculationResult["series"][0];
      ppf?: CalculationResult["series"][0];
    };
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  viewMode: CompareViewMode;
  inflation: number;
  taxSlab: number;
}

const TOOLTIP_ROWS = [
  {
    id: "sip" as const,
    label: "Equity SIP",
    dot: "bg-instrument-sip",
    text: "text-green-600 dark:text-green-400",
  },
  {
    id: "ppf" as const,
    label: "Govt PPF",
    dot: "bg-instrument-ppf",
    text: "text-purple-600 dark:text-purple-400",
  },
  {
    id: "fd" as const,
    label: "Bank FD",
    dot: "bg-instrument-fd",
    text: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "rd" as const,
    label: "Bank RD",
    dot: "bg-instrument-rd",
    text: "text-teal-600 dark:text-teal-400",
  },
];

const VIEW_MODE_CAPTION: Record<CompareViewMode, string> = {
  nominal: "Headline value",
  taxed: "After tax",
  real: "Real value in today's ₹",
};

const CustomChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, viewMode }) => {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0].payload;
  const raw = data.raw;

  const pickValue = (point: CalculationResult["series"][0]): number => {
    if (viewMode === "nominal") return point.headlineValue;
    if (viewMode === "taxed") return point.postTaxValue;
    return point.realValue;
  };

  return (
    <div className="min-w-[250px] space-y-2.5 rounded-card border border-border bg-card/95 p-3.5 text-xs shadow-xl backdrop-blur-md">
      <div className="space-y-1 border-b border-border pb-2">
        <div className="flex items-center justify-between gap-4">
          <span className="font-bold text-body">{data.label}</span>
          <span className="tabular-nums text-muted">
            Invested: {formatCompactINR(data.invested)}
          </span>
        </div>
        <span className="block text-xs font-medium text-muted">
          {VIEW_MODE_CAPTION[viewMode]}
        </span>
      </div>

      <div className="space-y-2">
        {TOOLTIP_ROWS.map((row) => {
          const point = raw[row.id];
          if (!point) return null;

          const value = pickValue(point);
          const erosion = point.headlineValue - point.realValue;

          return (
            <div key={row.id} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${row.dot}`} />
                <span className="font-semibold text-body">{row.label}</span>
              </div>

              <div className="text-right tabular-nums">
                <span className={`block font-bold ${row.text}`}>
                  {formatINR(Math.round(value))}
                </span>
                {viewMode === "real" && erosion > 0 ? (
                  <span className="block text-xs text-red-500">
                    -{formatCompactINR(erosion)} to tax and inflation
                  </span>
                ) : (
                  <span className="block text-xs text-muted">
                    Real: {formatCompactINR(point.realValue)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
