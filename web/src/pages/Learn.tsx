import React from "react";
import { BookOpen, HelpCircle, FileText, CheckCircle2 } from "lucide-react";

export const Learn: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <div className="flex items-center space-x-2 text-primary dark:text-indigo-400 mb-1">
          <BookOpen className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Investor Education</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-body">Investment Knowledge Hub</h1>
        <p className="text-sm text-muted mt-1">
          Master the math of Indian taxation, compounding cycles, and real purchasing power
          preservation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-card border border-border bg-card p-6 space-y-3">
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
            <FileText className="w-5 h-5" />
            <h3 className="text-base font-bold text-body">Finance Act 2024 Slabs</h3>
          </div>
          <p className="text-sm text-muted">
            Detailed breakdown of how the July 2024 Union Budget shifted equity LTCG from 10% to
            12.5% and STCG to 20%.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-6 space-y-3">
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
            <HelpCircle className="w-5 h-5" />
            <h3 className="text-base font-bold text-body">Quarterly Compounding</h3>
          </div>
          <p className="text-sm text-muted">
            Why Indian banks credit interest quarterly on FDs and RDs and how it differs from annual
            or monthly compounding.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-6 space-y-3">
          <div className="flex items-center space-x-2 text-primary dark:text-indigo-400">
            <CheckCircle2 className="w-5 h-5 text-semantic-gain" />
            <h3 className="text-base font-bold text-body">EEE Status Explained</h3>
          </div>
          <p className="text-sm text-muted">
            Why Public Provident Fund (PPF) remains one of India's few truly exempt-exempt-exempt
            wealth compounding vehicles.
          </p>
        </div>
      </div>
    </div>
  );
};
