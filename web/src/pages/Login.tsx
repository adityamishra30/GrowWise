import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../store/auth";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const { code } = await login(email);
      setDemoCode(code);
      // Small timeout so user can see code, then navigate to /verify with state
      setTimeout(() => {
        navigate(`/verify?email=${encodeURIComponent(email)}`, { state: { email, code } });
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SECURE PASSWORDLESS PORTAL</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Log in to GrowWise
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            Access your saved scenarios, custom tax slabs, and real return comparisons.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-card border border-border bg-card shadow-sm space-y-5">
          {demoCode && (
            <div className="p-3 rounded-control bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium text-center animate-pulse">
              Demo mode: Your 6-digit verification code is <strong className="text-sm font-bold tracking-widest">{demoCode}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-body">
                Work or personal email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3 top-3" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="investor@example.in"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-control border border-border bg-page text-body focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-control font-semibold text-sm text-white bg-primary hover:bg-primary-hover disabled:opacity-50 transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <span>{loading ? "Sending code..." : "Send login code"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-border"></div>
            <span className="absolute px-3 bg-card text-[11px] font-semibold text-muted uppercase tracking-wider">
              or continue with
            </span>
          </div>

          <button
            type="button"
            disabled
            className="w-full py-2.5 rounded-control border border-border bg-page text-muted opacity-60 cursor-not-allowed text-xs font-medium flex items-center justify-center gap-2"
            title="Google Sign-In coming soon"
          >
            <span>Continue with Google</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-pill bg-card border border-border">Soon</span>
          </button>
        </div>

        <p className="text-center text-xs text-muted">
          New to GrowWise?{" "}
          <Link to="/register" className="font-semibold text-primary dark:text-indigo-400 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
