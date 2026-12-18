import React from "react";
import { Link } from "react-router-dom";

export interface CtaBannerProps {
  title: string;
  description: string;
  to: string;
  actionLabel: string;
}

/** Closing call to action, repeated at the foot of every calculator. */
export const CtaBanner: React.FC<CtaBannerProps> = ({
  title,
  description,
  to,
  actionLabel,
}) => (
  <div className="flex flex-col items-center justify-between gap-5 rounded-card bg-primary p-6 text-white shadow-lg sm:flex-row sm:p-8">
    <div className="space-y-1.5 text-center sm:text-left">
      <h4 className="text-base font-bold text-white">{title}</h4>
      <p className="max-w-xl text-sm leading-relaxed text-white/80">{description}</p>
    </div>

    <Link
      to={to}
      className="shrink-0 rounded-control bg-white px-5 py-2.5 text-sm font-bold text-primary shadow-md transition-colors hover:bg-slate-100"
    >
      {actionLabel}
    </Link>
  </div>
);
