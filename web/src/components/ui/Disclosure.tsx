import React, { useId, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface DisclosureProps {
  title: string;
  description?: string;
  /** Label shown when collapsed; the open label is derived from it */
  openLabel?: string;
  closeLabel?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Collapsible panel used for annual schedules and detail tables.
 *
 * Carries aria-expanded and aria-controls, which the hand-rolled versions
 * omitted, so a screen reader never announced the open or closed state.
 */
export const Disclosure: React.FC<DisclosureProps> = ({
  title,
  description,
  openLabel = "View details",
  closeLabel = "Hide details",
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="overflow-hidden rounded-card border border-border bg-card shadow-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-page sm:p-6"
      >
        <div className="space-y-1">
          <h3 className="text-base font-bold text-body">{title}</h3>
          {description && <p className="text-xs leading-relaxed text-muted">{description}</p>}
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-primary dark:text-indigo-400">
          <span className="hidden sm:inline">{open ? closeLabel : openLabel}</span>
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {open && (
        <div id={panelId} className="border-t border-border p-5 sm:p-6">
          {children}
        </div>
      )}
    </div>
  );
};
