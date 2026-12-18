import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ArrowRight, ShieldCheck, User, Check } from "lucide-react";
import { Card } from "../components/ui";
import { useAuth } from "../store/auth";

const DEFAULT_RETURN_URL = "/profile";
const REDIRECT_DELAY_MS = 1200;

/**
 * Only same-site paths may be used as a post-signup redirect target, otherwise a
 * crafted ?returnUrl= would send the user to another origin after sign-in.
 */
const resolveReturnUrl = (raw: string | null): string => {
  if (!raw) return DEFAULT_RETURN_URL;
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
};

export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const returnUrl = resolveReturnUrl(searchParams.get("returnUrl"));
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoToast, setDemoToast] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const redirectTimer = useRef<number | null>(null);

  // Drop a pending redirect if the user leaves before it fires.
  useEffect(() => {
    return () => {
      if (redirectTimer.current !== null) {
        window.clearTimeout(redirectTimer.current);
        redirectTimer.current = null;
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError(null);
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
        localStorage.setItem(
          `growwise_user_${email.trim().toLowerCase()}`,
          JSON.stringify(dummyUser)
        );
      }

      // `loading` deliberately stays true while the redirect is pending, so the
      // submit button cannot be pressed a second time during the delay.
      redirectTimer.current = window.setTimeout(() => {
        redirectTimer.current = null;
        navigate(
          `/verify?email=${encodeURIComponent(email)}&returnUrl=${encodeURIComponent(returnUrl)}`,
          {
            state: { email, code, name, returnUrl },
          }
        );
      }, REDIRECT_DELAY_MS);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not create your account. Please try again."
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12 sm:px-6">
      {/* Toast Notification */}
      {demoToast && (
        <div className="animate-in fade-in slide-in-from-top-2 fixed right-6 top-20 z-50 flex items-center gap-2 rounded-control bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl dark:bg-slate-100 dark:text-slate-900">
          <Check className="h-4 w-4 text-emerald-400 dark:text-emerald-600" />
          <span>{demoToast}</span>
        </div>
      )}

      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-pill border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>JOIN GROWWISE INTELLIGENCE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-body">
            Create your account
          </h1>
          <p className="text-sm text-muted">
            Save comparison scenarios and calculate your real after-tax wealth trajectory.
          </p>
        </div>

        <Card className="space-y-8">
          {error && (
            <div
              role="alert"
              className="rounded-control border border-red-500/30 bg-red-500/10 p-3 text-center text-xs text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-sm font-semibold text-body">
                Full name (optional)
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aditya Sharma"
                  className="w-full rounded-control border border-border bg-page py-2 pl-9 pr-3 text-sm text-body transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-sm font-semibold text-body">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="investor@example.in"
                  className="w-full rounded-control border border-border bg-page py-2 pl-9 pr-3 text-sm text-body transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-control bg-primary py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              <span>{loading ? "Creating account..." : "Continue with email"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-[11px] leading-relaxed text-muted">
            By signing up, you agree to our{" "}
            <Link to="/terms" className="underline hover:text-body">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline hover:text-body">
              Privacy Policy
            </Link>
            .
          </p>
        </Card>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
            className="font-semibold text-primary hover:underline dark:text-indigo-400"
          >
            Log in instead
          </Link>
        </p>
      </div>
    </div>
  );
};
