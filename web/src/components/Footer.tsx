import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Info } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-border bg-card text-muted transition-colors">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Mandatory Regulatory & Educational Disclaimer */}
        <div className="rounded-card border border-border bg-page p-5 mb-8">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-body">
                Regulatory & Educational Disclaimer
              </h4>
              <p className="text-sm leading-relaxed text-muted">
                For information and education only. Not investment advice. Rates are illustrative
                defaults unless marked as notified. Market-linked returns are not guaranteed.
              </p>
            </div>
          </div>
        </div>

        {/* Links & Attribution */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 border-t border-border text-sm">
          <div className="flex items-center space-x-2 text-body">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold">GrowWise India</span>
            <span className="text-muted">
              © {new Date().getFullYear()} GrowWise India. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="hover:text-body transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-body transition-colors">
              Terms of Use
            </Link>
            <Link to="/about" className="hover:text-body transition-colors">
              About Us
            </Link>
            <Link to="/data-sources" className="hover:text-body transition-colors">
              Data Sources
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
