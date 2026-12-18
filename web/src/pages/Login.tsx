import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ArrowRight, ShieldCheck, Check } from "lucide-react";
import { Card } from "../components/ui";
import { useAuth } from "../store/auth";

const DEFAULT_RETURN_URL = "/profile";
const REDIRECT_DELAY_MS = 1200;

const GOOGLE_LOGO_PATHS = [
  {
    d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z",
    fill: "#4285F4",
  },
  {
    d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z",
    fill: "#34A853",
  },
  {
    d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z",
    fill: "#FBBC05",
  },
  {
    d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z",
    fill: "#EA4335",
  },
];

/**
 * Only same-site paths may be used as a post-login redirect target, otherwise a
 * crafted ?returnUrl= would send the user to another origin after sign-in.
 */
const resolveReturnUrl = (raw: string | null): string => {
  if (!raw) return DEFAULT_RETURN_URL;
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
};

export const Login: React.FC = () => {
  const [searchParams] = useSearchParams();
  const returnUrl = resolveReturnUrl(searchParams.get("returnUrl"));
  const [email, setEmail] = useState("");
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
      // `loading` deliberately stays true while the redirect is pending, so the
      // submit button cannot be pressed a second time during the delay.
      redirectTimer.current = window.setTimeout(() => {
        redirectTimer.current = null;
        navigate(
          `/verify?email=${encodeURIComponent(email)}&returnUrl=${encodeURIComponent(returnUrl)}`,
          {
            state: { email, code, returnUrl },
          }
        );
      }, REDIRECT_DELAY_MS);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not send the login code. Please try again."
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
            <span>SECURE PASSWORDLESS PORTAL</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-body">
            Log in to GrowWise
          </h1>
          <p className="text-sm text-muted">
            Access your saved scenarios, custom tax slabs, and real return comparisons.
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
              <label htmlFor="login-email" className="block text-sm font-semibold text-body">
                Work or personal email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted" />
                <input
                  id="login-email"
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
              <span>{loading ? "Generating code..." : "Send login code"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-border"></div>
            <span className="absolute bg-card px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
              or continue with
            </span>
          </div>

          <div className="group relative">
            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-control border border-border bg-page py-2.5 text-xs font-medium text-muted opacity-60"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {GOOGLE_LOGO_PATHS.map((path) => (
                  <path key={path.fill} d={path.d} fill={path.fill} />
                ))}
              </svg>
              <span>Continue with Google</span>
              <span className="rounded-pill border border-border bg-card px-1.5 py-0.5 text-[10px]">
                Soon
              </span>
            </button>
            <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 flex-col items-center group-hover:flex">
              <span className="whitespace-nowrap rounded bg-slate-900 px-2.5 py-1 text-xs font-medium text-white shadow-md">
                Google OAuth coming in Phase 4
              </span>
            </div>
          </div>
        </Card>

        <p className="text-center text-sm text-muted">
          New to GrowWise?{" "}
          <Link
            to={`/register?returnUrl=${encodeURIComponent(returnUrl)}`}
            className="font-semibold text-primary hover:underline dark:text-indigo-400"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
