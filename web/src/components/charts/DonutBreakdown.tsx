import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatINR } from "@growwise/engine";

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export interface DonutBreakdownProps {
  data: DonutSlice[];
  /** Small label inside the ring */
  centerLabel?: string;
  /** Large value inside the ring */
  centerValue?: string;
  centerValueClassName?: string;
  height?: number;
}

/**
 * Donut chart with a centre readout and a value legend.
 *
 * All five calculators rendered this same chart inline with identical
 * radii, padding and tooltip styling.
 */
export const DonutBreakdown: React.FC<DonutBreakdownProps> = ({
  data,
  centerLabel,
  centerValue,
  centerValueClassName = "text-body",
  height = 224,
}) => {
  return (
    <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
      <div className="relative select-none" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={3}
              isAnimationActive={false}
            >
              {data.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(val: number) => formatINR(Math.round(val))}
              contentStyle={{
                borderRadius: "8px",
                fontSize: "12px",
                backgroundColor: "#0F172A",
                color: "#FFFFFF",
                border: "none",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {(centerLabel || centerValue) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            {centerLabel && (
              <span className="text-xs font-bold uppercase tracking-wide text-muted">
                {centerLabel}
              </span>
            )}
            {centerValue && (
              <span className={`text-lg font-bold tabular-nums ${centerValueClassName}`}>
                {centerValue}
              </span>
            )}
          </div>
        )}
      </div>

      <ul className="space-y-2.5">
        {data.map((slice) => (
          <li
            key={slice.name}
            className="flex items-center justify-between gap-3 rounded-control border border-border bg-page p-2.5"
          >
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-sm font-medium text-body">{slice.name}</span>
            </div>
            <span className="text-sm font-bold tabular-nums text-body">
              {formatINR(Math.round(slice.value))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
