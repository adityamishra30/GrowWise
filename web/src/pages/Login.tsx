import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ArrowRight, ShieldCheck, Check } from "lucide-react";
import { useAuth } from "../store/auth";

export const Login: React.FC = () => {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "/profile";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoToast, setDemoToast] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const { code } = await login(email);
      setDemoToast(`Demo mode: your verification code is ${code}`);
      setTimeout(() => {
        navigate(`/verify?email=${encodeURIComponent(email)}&returnUrl=${encodeURIComponent(returnUrl)}`, {
          state: { email, code, returnUrl },
        });
      }, 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6">
      {/* Toast Notification */}
      {demoToast && (
        <div className="fixed top-20 right-6 z-50 px-4 py-3 rounded-control bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-2xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{demoToast}</span>
        </div>
      )}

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
              <span>{loading ? "Generating code..." : "Send login code"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-border"></div>
            <span className="absolute px-3 bg-card text-[11px] font-semibold text-muted uppercase tracking-wider">
              or continue with
            </span>
          </div>

          <div className="relative group">
            <button
              type="button"
              disabled
              className="w-full py-2.5 rounded-control border border-border bg-page text-muted opacity-60 cursor-not-allowed text-xs font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
              <span>Continue with Google</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-pill bg-card border border-border">Soon</span>
            </button>
            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-50">
              <span className="whitespace-nowrap px-2.5 py-1 text-xs font-medium text-white bg-slate-900 rounded shadow-md">
                Google OAuth coming in Phase 4
              </span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-muted">
          New to GrowWise?{" "}
          <Link
            to={`/register?returnUrl=${encodeURIComponent(returnUrl)}`}
            className="font-semibold text-primary dark:text-indigo-400 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
