import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatCompactINR, formatINR } from "../lib/format";
import { loadUserPreferences, saveUserPreferences } from "../lib/preferences";
import { LocalAuthService } from "../lib/auth";

describe("web format helpers", () => {
  it("re-exports Indian formatting helpers", () => {
    expect(formatINR(200000)).toBe("₹2,00,000");
    expect(formatCompactINR(12500000)).toBe("₹1.25 Cr");
  });
});

describe("preferences helpers", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("saves and loads valid preferences", () => {
    saveUserPreferences({ taxSlab: 0.2, isSenior: true, inflation: 5.5, currency: "full" });
    expect(loadUserPreferences()).toEqual({
      taxSlab: 0.2,
      isSenior: true,
      inflation: 5.5,
      currency: "full",
    });
  });

  it("falls back safely on corrupted localStorage values", () => {
    localStorage.setItem("growwise_default_tax_slab", "not-a-number");
    localStorage.setItem("growwise_default_inflation", "999");
    localStorage.setItem("growwise_default_currency", "unknown");
    const prefs = loadUserPreferences();
    expect(prefs.taxSlab).toBe(0.3);
    expect(prefs.inflation).toBeGreaterThanOrEqual(0);
    expect(prefs.currency).toBe("compact");
  });
});

describe("LocalAuthService", () => {
  const service = new LocalAuthService();

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("generates a 6-digit code, normalizes email, and verifies successfully", async () => {
    const { code, isNewUser } = await service.sendVerificationCode("  Test@Example.COM ");
    expect(code).toMatch(/^\d{6}$/);
    expect(isNewUser).toBe(true);

    const { user, token } = await service.verifyCode("test@example.com", code);
    expect(user.email).toBe("test@example.com");
    expect(token).toBeTruthy();
    expect(service.getCurrentUser()?.email).toBe("test@example.com");

    const second = await service.sendVerificationCode("TEST@example.com");
    expect(second.isNewUser).toBe(false);

    service.logout();
    expect(service.getCurrentUser()).toBeNull();
  });

  it("rejects expired verification codes", async () => {
    const { code } = await service.sendVerificationCode("expire@example.com");
    const raw = JSON.parse(localStorage.getItem("growwise_pending_code") || "{}");
    raw.expiresAt = Date.now() - 1000;
    localStorage.setItem("growwise_pending_code", JSON.stringify(raw));

    await expect(service.verifyCode("expire@example.com", code)).rejects.toThrow(/Invalid|expired/);
  });

  it("rejects wrong verification codes", async () => {
    await service.sendVerificationCode("wrong@example.com");
    await expect(service.verifyCode("wrong@example.com", "000000")).rejects.toThrow(/Invalid/);
  });
});
