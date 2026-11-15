import React from "react";
import { Link } from "react-router-dom";
import { Bookmark, Sliders, Shield, LogOut, ArrowRight } from "lucide-react";
import { useAuth } from "../store/auth";

export const Profile: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-6 max-w-4xl py-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg shadow-sm">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : "GW"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-body">{user?.name || "Investor Profile"}</h1>
            <p className="text-sm text-muted">{user?.email || "guest@growwise.in"}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/compare"
            className="px-4 py-2 rounded-control text-xs font-semibold text-white bg-primary hover:bg-primary-hover transition-colors shadow-sm inline-flex items-center gap-1.5"
          >
            <span>Master Comparator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-2 rounded-control text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-card border border-border bg-card space-y-3">
          <div className="w-9 h-9 rounded-control bg-primary/10 text-primary dark:text-indigo-400 flex items-center justify-center">
            <Sliders className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-body">Tax Profile & Slabs</h2>
          <p className="text-xs text-muted leading-relaxed">
            Configure your standard income slab (0%, 5%, 10%, 15%, 20%, 30%), senior citizen eligibility, and state cess.
          </p>
        </div>

        <div className="p-5 rounded-card border border-border bg-card space-y-3">
          <div className="w-9 h-9 rounded-control bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-body">Saved Scenarios</h2>
          <p className="text-xs text-muted leading-relaxed">
            Manage your saved 10-year, 15-year, and custom comparison runs. Compare equity vs bank yields anytime.
          </p>
        </div>

        <div className="p-5 rounded-card border border-border bg-card space-y-3">
          <div className="w-9 h-9 rounded-control bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-body">Data Ownership</h2>
          <p className="text-xs text-muted leading-relaxed">
            Under DPDP Act 2023, all calculations are client-side. Export your JSON data or wipe local storage tokens completely.
          </p>
        </div>
      </div>
    </div>
  );
};
