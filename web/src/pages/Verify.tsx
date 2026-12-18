import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { ShieldCheck, ArrowRight, RotateCw, Check } from "lucide-react";
import { Card } from "../components/ui";
import { useAuth } from "../store/auth";

const DEFAULT_RETURN_URL = "/profile";
const CODE_LENGTH = 6;
const RESEND_COUNTDOWN_SECONDS = 30;
const EMPTY_DIGITS: string[] = ["", "", "", "", "", ""];

/**
 * Only same-site paths may be used as a post-verification redirect target,
 * otherwise a crafted ?returnUrl= would send the user to another origin.
 */
const resolveReturnUrl = (raw: string | null | undefined): string => {
  if (!raw) return DEFAULT_RETURN_URL;
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
};

export const Verify: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verify, login } = useAuth();

  const emailParam =
    searchParams.get("email") || (location.state as { email?: string })?.email || "";
  const codeParam = (location.state as { code?: string })?.code || "";
  const returnUrl = resolveReturnUrl(
    searchParams.get("returnUrl") || (location.state as { returnUrl?: string })?.returnUrl
  );

  const [digits, setDigits] = useState(EMPTY_DIGITS);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(
    codeParam ? `Demo mode: your verification code is ${codeParam}` : null
  );
  const [countdown, setCountdown] = useState<number>(RESEND_COUNTDOWN_SECONDS);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // 30s Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Auto-fill code if passed in state/demo
  useEffect(() => {
    if (codeParam && codeParam.length === CODE_LENGTH) {
      setDigits(codeParam.split(""));
    }
  }, [codeParam]);

  // Handle digit input with auto-advance
  const handleDigitChange = (index: number, val: string) => {
    if (!/^[0-9]?$/.test(val)) return;
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);

    if (val && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspace navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Support pasting full 6-digit code
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^[0-9]{6}$/.test(pastedData)) {
      setDigits(pastedData.split(""));
      inputRefs.current[CODE_LENGTH - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = digits.join("");
    if (fullCode.length !== CODE_LENGTH) {
      setError("Please enter the full 6-digit verification code");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await verify(emailParam || "demo@growwise.in", fullCode);
      navigate(returnUrl);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Verification failed. Please try again. (Test code: 123456)");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!emailParam || countdown > 0) return;
    try {
      const { code } = await login(emailParam);
      setToastMsg(`Demo mode: your new code is ${code}`);
      setDigits(code.split(""));
      setCountdown(RESEND_COUNTDOWN_SECONDS);
    } catch {
      setError("Failed to resend code");
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12 sm:px-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="animate-in fade-in slide-in-from-top-2 fixed right-6 top-20 z-50 flex items-center gap-2 rounded-control bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl dark:bg-slate-100 dark:text-slate-900">
          <Check className="h-4 w-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-pill border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>VERIFICATION CODE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-body">
            Check your email
          </h1>
          <p className="text-sm text-muted">
            We sent a 6-digit confirmation code to{" "}
            <strong className="text-body">{emailParam || "your email"}</strong>.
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
            <div className="flex justify-between gap-3" onPaste={handlePaste}>
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  autoComplete={idx === 0 ? "one-time-code" : "off"}
                  aria-label={`Verification code digit ${idx + 1}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="h-12 w-11 rounded-control border border-border bg-page text-center text-lg font-bold tabular-nums text-body transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  data-numeric="tabular"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-control bg-primary py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              <span>{loading ? "Verifying..." : "Verify & Sign in"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
            <span>Didn&apos;t receive the code?</span>
            <button
              type="button"
              disabled={countdown > 0}
              onClick={handleResend}
              className="flex items-center gap-1 font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-indigo-400"
            >
              <RotateCw className="h-3 w-3" />
              <span>{countdown > 0 ? `Resend code (${countdown}s)` : "Resend code"}</span>
            </button>
          </div>

          <p className="border-t border-border/50 pt-4 text-center text-[11px] text-muted">
            <em>Demo Mode Hint:</em> Any generated code or standard test code{" "}
            <strong>123456</strong> is accepted.
          </p>
        </Card>

        <p className="text-center text-sm text-muted">
          Wrong email address?{" "}
          <Link
            to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
            className="font-semibold text-primary hover:underline dark:text-indigo-400"
          >
            Use a different email
          </Link>
        </p>
      </div>
    </div>
  );
};
