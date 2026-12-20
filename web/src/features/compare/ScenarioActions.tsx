import React from "react";
import { Share2, Copy, Bookmark, Printer, RotateCcw } from "lucide-react";

export interface ScenarioActionsProps {
  onShare: () => void;
  onCopySummary: () => void;
  onSave: () => void;
  onExport: () => void;
  onReset: () => void;
}

export const ScenarioActions: React.FC<ScenarioActionsProps> = ({
  onShare,
  onCopySummary,
  onSave,
  onExport,
  onReset,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onCopySummary}
        className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
        title="Copy plain-text summary for WhatsApp or email"
      >
        <Copy className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
        <span>Copy summary</span>
      </button>

      <button
        type="button"
        onClick={onShare}
        className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
        title="Copy shareable link with current inputs"
      >
        <Share2 className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
        <span>Share</span>
      </button>

      <button
        type="button"
        onClick={onSave}
        className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
        title="Save this simulation scenario"
      >
        <Bookmark className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
        <span>Save</span>
      </button>

      <button
        type="button"
        onClick={onExport}
        className="px-3 py-2 rounded-control border border-border bg-card hover:bg-page text-xs font-semibold text-body transition-colors flex items-center gap-1.5 shadow-sm"
        title="Export clean view / Print"
      >
        <Printer className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
        <span>Export</span>
      </button>

      <button
        type="button"
        onClick={onReset}
        className="p-2 rounded-control border border-border bg-card hover:bg-page text-muted hover:text-body transition-colors"
        title="Reset to defaults"
        aria-label="Reset to defaults"
      >
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};
