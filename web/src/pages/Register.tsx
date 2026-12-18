import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ArrowRight, ShieldCheck, User, Check } from "lucide-react";
import { useAuth } from "../store/auth";

export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "/profile";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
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

      if (name.trim()) {
        const dummyUser = {
          id: `usr_${Date.now()}`,
          email: email.trim().toLowerCase(),
          name: name.trim(),
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(`growwise_user_${email.trim().toLowerCase()}`, JSON.stringify(dummyUser));
      }

      setTimeout(() => {
        navigate(`/verify?email=${encodeURIComponent(email)}&returnUrl=${encodeURIComponent(returnUrl)}`, {
          state: { email, code, name, returnUrl },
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
            <span>JOIN GROWWISE INTELLIGENCE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Create your account
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            Save comparison scenarios and calculate your real after-tax wealth trajectory.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-card border border-border bg-card shadow-sm space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-xs font-semibold text-body">
                Full name (optional)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-muted absolute left-3 top-3" />
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aditya Sharma"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-control border border-border bg-page text-body focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-semibold text-body">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3 top-3" />
                <input
                  id="reg-email"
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
              <span>{loading ? "Creating account..." : "Continue with email"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-[11px] text-muted text-center leading-relaxed">
            By signing up, you agree to our{" "}
            <Link to="/terms" className="underline hover:text-body">Terms</Link> and{" "}
            <Link to="/privacy" className="underline hover:text-body">Privacy Policy</Link>.
          </p>
        </div>

        <p className="text-center text-xs text-muted">
          Already have an account?{" "}
          <Link
            to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
            className="font-semibold text-primary dark:text-indigo-400 hover:underline"
          >
            Log in instead
          </Link>
        </p>
      </div>
    </div>
  );
};
