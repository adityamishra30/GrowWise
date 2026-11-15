import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Home, BarChart3 } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center py-16 px-4 sm:px-6 lg:px-8 text-center">
      <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center mb-6 shadow-sm">
        <AlertCircle className="w-7 h-7" />
      </div>

      <div className="space-y-3 max-w-md">
        <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
          Error 404 • Page Not Found
        </span>
        <h1 className="text-3xl font-extrabold text-body tracking-tight">
          Page Not Located
        </h1>
        <p className="text-sm text-muted leading-relaxed">
          The requested path does not exist on GrowWise India. You can return to our verified financial tools below.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control font-semibold text-white bg-primary hover:bg-primary-hover transition-colors shadow-sm text-sm"
        >
          <Home className="w-4 h-4" />
          <span>Go to Home</span>
        </Link>
        <Link
          to="/compare"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control font-semibold text-body bg-card border border-border hover:bg-page transition-colors text-sm"
        >
          <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Master Comparator</span>
        </Link>
      </div>
    </div>
  );
};
