import React from "react";
import { formatINR } from "@growwise/engine";

export interface ScheduleRow {
  year: number;
  invested: number;
  headline: number;
  taxPaid: number;
  postTax: number;
  real: number;
}

export interface ScheduleTableProps {
  rows: ScheduleRow[];
  /** Tailwind text colour class for the headline maturity column */
  headlineClassName?: string;
}

/**
 * Year-by-year accrual table shared by every calculator.
 *
 * Numbers are right-aligned and tabular so columns line up, which the
 * five inline copies did inconsistently.
 */
export const ScheduleTable: React.FC<ScheduleTableProps> = ({
  rows,
  headlineClassName = "text-primary dark:text-indigo-400",
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-page text-xs font-bold uppercase tracking-wide text-muted">
            <th scope="col" className="px-3 py-3">
              Year
            </th>
            <th scope="col" className="px-3 py-3 text-right">
              Principal
            </th>
            <th scope="col" className="px-3 py-3 text-right">
              Pre-tax value
            </th>
            <th scope="col" className="px-3 py-3 text-right text-amber-600 dark:text-amber-400">
              Tax drag
            </th>
            <th scope="col" className="px-3 py-3 text-right">
              Post-tax value
            </th>
            <th scope="col" className="px-3 py-3 text-right">
              Real value (today&apos;s ₹)
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border font-medium tabular-nums text-body">
          {rows.map((row) => (
            <tr key={row.year} className="transition-colors hover:bg-page">
              <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                Year {row.year}
              </th>
              <td className="px-3 py-2.5 text-right text-muted">
                {formatINR(Math.round(row.invested))}
              </td>
              <td className={`px-3 py-2.5 text-right font-semibold ${headlineClassName}`}>
                {formatINR(Math.round(row.headline))}
              </td>
              <td className="px-3 py-2.5 text-right text-amber-600 dark:text-amber-400">
                {row.taxPaid > 0 ? `-${formatINR(Math.round(row.taxPaid))}` : "—"}
              </td>
              <td className="px-3 py-2.5 text-right">{formatINR(Math.round(row.postTax))}</td>
              <td
                className={`px-3 py-2.5 text-right font-bold ${
                  row.real >= row.invested
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {formatINR(Math.round(row.real))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
