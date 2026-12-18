import React from "react";

export interface StatCardProps {
  label: string;
  value: string;
  /** Supporting line below the value */
  hint?: React.ReactNode;
  /** Tailwind text colour class for the value */
  valueClassName?: string;
  /** Tailwind text colour class for the hint */
  hintClassName?: string;
  /** Draw the card with a heavier border to mark it as the headline figure */
  emphasis?: boolean;
}

/** Single headline metric. */
export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  valueClassName = "text-body",
  hintClassName = "text-muted",
  emphasis = false,
}) => {
  return (
    <div
      className={`space-y-1.5 rounded-card border bg-card p-4 shadow-sm sm:p-5 ${
        emphasis ? "border-primary/30 dark:border-indigo-400/30" : "border-border"
      }`}
    >
      <span className="block text-xs font-bold uppercase tracking-wider text-muted">{label}</span>
      <div className={`text-xl font-bold tabular-nums sm:text-2xl ${valueClassName}`}>{value}</div>
      {hint && <div className={`text-xs font-medium tabular-nums ${hintClassName}`}>{hint}</div>}
    </div>
  );
};

/** Responsive grid for StatCard groups. */
export const StatGrid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
);
