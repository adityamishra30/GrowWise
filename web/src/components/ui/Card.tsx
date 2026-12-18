import React from "react";
import type { LucideIcon } from "lucide-react";

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  /** Use the page background instead of the card background */
  muted?: boolean;
  /** Remove inner padding, for cards that manage their own layout */
  flush?: boolean;
}

/**
 * Standard surface container.
 *
 * The literal "rounded-card border border-border bg-card" string appeared
 * 99 times across the app with inconsistent padding and shadows.
 */
export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  muted = false,
  flush = false,
}) => {
  const surface = muted ? "bg-page" : "bg-card shadow-sm";
  const padding = flush ? "" : "p-5 sm:p-6";

  return (
    <div className={`rounded-card border border-border ${surface} ${padding} ${className}`.trim()}>
      {children}
    </div>
  );
};

export interface CardHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  /** Short status or context label shown on the right */
  badge?: React.ReactNode;
}

/** Heading row for a Card, with an optional icon and right-aligned badge. */
export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  description,
  icon: Icon,
  iconClassName = "text-primary dark:text-indigo-400",
  badge,
}) => {
  return (
    <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          {Icon && <Icon className={`h-4 w-4 shrink-0 ${iconClassName}`} />}
          <h2 className="text-base font-bold text-body">{title}</h2>
        </div>
        {description && <p className="text-xs leading-relaxed text-muted">{description}</p>}
      </div>

      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  );
};

/** Small pill used for rates, status and context labels. */
export const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "border-border bg-page text-muted",
}) => (
  <span
    className={`inline-flex items-center rounded-pill border px-2.5 py-1 text-xs font-semibold ${className}`}
  >
    {children}
  </span>
);
