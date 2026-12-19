import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { LocalAuthService } from "./auth";

describe("LocalAuthService", () => {
  let service: LocalAuthService;

  beforeEach(() => {
    localStorage.clear();
    service = new LocalAuthService();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T00:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("generates a 6-digit code and marks a new user", async () => {
    const res = await service.sendVerificationCode("Alice@Example.com");
    expect(res.code).toMatch(/^\d{6}$/);
    expect(res.isNewUser).toBe(true);

    const { user, token } = await service.verifyCode("alice@example.com", res.code);
    expect(user.email).toBe("alice@example.com");
    expect(token).toMatch(/^gw_demo_token_/);
    expect(service.getCurrentUser()?.email).toBe("alice@example.com");
  });

  it("rejects expired verification codes", async () => {
    const { code } = await service.sendVerificationCode("expire@example.com");
    // Advance past the 10-minute TTL
    vi.advanceTimersByTime(10 * 60 * 1000 + 1000);

    await expect(service.verifyCode("expire@example.com", code)).rejects.toThrow(/expired/i);
  });

  it("locks out after too many invalid attempts", async () => {
    const { code } = await service.sendVerificationCode("attempts@example.com");
    const wrongCode = code === "000000" ? "999999" : "000000";

    for (let i = 0; i < 4; i++) {
      await expect(service.verifyCode("attempts@example.com", wrongCode)).rejects.toThrow(
        /invalid/i
      );
    }

    await expect(service.verifyCode("attempts@example.com", wrongCode)).rejects.toThrow(
      /too many invalid attempts/i
    );

    // Even the real code should no longer work because pending code was cleared
    await expect(service.verifyCode("attempts@example.com", code)).rejects.toThrow(/invalid/i);
  });

  it("invalidates previous code and resets attempts on resend", async () => {
    const first = await service.sendVerificationCode("resend@example.com");
    const wrongCode = first.code === "000000" ? "999999" : "000000";
    await expect(service.verifyCode("resend@example.com", wrongCode)).rejects.toThrow(/invalid/i);

    const second = await service.sendVerificationCode("resend@example.com");
    if (first.code !== second.code) {
      await expect(service.verifyCode("resend@example.com", first.code)).rejects.toThrow(
        /invalid/i
      );
    }
    const { user } = await service.verifyCode("resend@example.com", second.code);
    expect(user.email).toBe("resend@example.com");
  });

  it("does not allow dev bypass code 123456 in production mode", async () => {
    vi.stubEnv("DEV", false);
    const { code } = await service.sendVerificationCode("prod@example.com");
    const bypass = "123456";
    if (code !== bypass) {
      await expect(service.verifyCode("prod@example.com", bypass)).rejects.toThrow(/invalid/i);
    }
    const { user } = await service.verifyCode("prod@example.com", code);
    expect(user.email).toBe("prod@example.com");
  });

  it("clears session on logout", async () => {
    const { code } = await service.sendVerificationCode("logout@example.com");
    await service.verifyCode("logout@example.com", code);
    expect(service.getCurrentUser()).not.toBeNull();

    service.logout();
    expect(service.getCurrentUser()).toBeNull();
  });
});
