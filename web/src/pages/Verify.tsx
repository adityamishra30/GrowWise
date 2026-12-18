import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { ShieldCheck, ArrowRight, RotateCw, Check } from "lucide-react";
import { useAuth } from "../store/auth";

export const Verify: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verify, login } = useAuth();

  const emailParam = searchParams.get("email") || (location.state as { email?: string })?.email || "";
  const codeParam = (location.state as { code?: string })?.code || "";
  const returnUrl = searchParams.get("returnUrl") || (location.state as { returnUrl?: string })?.returnUrl || "/profile";

  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(codeParam ? `Demo mode: your verification code is ${codeParam}` : null);
  const [countdown, setCountdown] = useState<number>(30);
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
    if (codeParam && codeParam.length === 6) {
      setDigits(codeParam.split(""));
    }
  }, [codeParam]);

  // Handle digit input with auto-advance
  const handleDigitChange = (index: number, val: string) => {
    if (!/^[0-9]?$/.test(val)) return;
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);

    if (val && index < 5) {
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
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = digits.join("");
    if (fullCode.length !== 6) {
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
      setCountdown(30);
    } catch {
      setError("Failed to resend code");
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 px-4 py-3 rounded-control bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-2xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>VERIFICATION CODE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-body tracking-tight">
            Check your email
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            We sent a 6-digit confirmation code to{" "}
            <strong className="text-body">{emailParam || "your email"}</strong>.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-card border border-border bg-card shadow-sm space-y-5">
          {error && (
            <div className="p-3 rounded-control bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex justify-between gap-2" onPaste={handlePaste}>
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-11 h-12 text-center text-lg font-bold rounded-control border border-border bg-page text-body focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all tabular-nums"
                  data-numeric="tabular"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-control font-semibold text-sm text-white bg-primary hover:bg-primary-hover disabled:opacity-50 transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <span>{loading ? "Verifying..." : "Verify & Sign in"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-muted pt-2 border-t border-border">
            <span>Didn&apos;t receive the code?</span>
            <button
              type="button"
              disabled={countdown > 0}
              onClick={handleResend}
              className="font-semibold text-primary dark:text-indigo-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <RotateCw className="w-3 h-3" />
              <span>{countdown > 0 ? `Resend code (${countdown}s)` : "Resend code"}</span>
            </button>
          </div>

          <p className="text-[11px] text-muted text-center pt-2 border-t border-border/50">
            <em>Demo Mode Hint:</em> Any generated code or standard test code <strong>123456</strong> is accepted.
          </p>
        </div>

        <p className="text-center text-xs text-muted">
          Wrong email address?{" "}
          <Link
            to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
            className="font-semibold text-primary dark:text-indigo-400 hover:underline"
          >
            Use a different email
          </Link>
        </p>
      </div>
    </div>
  );
};
