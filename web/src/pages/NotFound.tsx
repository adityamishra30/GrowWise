import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Home, BarChart3 } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-500 shadow-sm">
        <AlertCircle className="h-7 w-7" />
      </div>

      <div className="max-w-md space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          Error 404 • Page Not Found
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-body">
          Page Not Located
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          The requested path does not exist on GrowWise India. You can return to our verified
          financial tools below.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover"
        >
          <Home className="h-4 w-4" />
          <span>Go to Home</span>
        </Link>
        <Link
          to="/compare"
          className="inline-flex items-center gap-2 rounded-control border border-border bg-card px-5 py-2.5 text-sm font-semibold text-body transition-colors hover:bg-page"
        >
          <BarChart3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>Master Comparator</span>
        </Link>
      </div>
    </div>
  );
};
