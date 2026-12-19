// Authentication Service Interface & Demo Local Implementation
// Note: This is an illustrative demo authentication service using localStorage.
// In production (Phase 4+), this will connect to the Django REST Framework backend.

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
}

export interface AuthService {
  getCurrentUser(): User | null;
  sendVerificationCode(email: string): Promise<{ code: string; isNewUser: boolean }>;
  verifyCode(email: string, code: string): Promise<{ user: User; token: string }>;
  logout(): void;
}

const STORAGE_KEY_USER = "growwise_auth_user";
const STORAGE_KEY_TOKEN = "growwise_auth_token";
const STORAGE_KEY_PENDING_CODE = "growwise_pending_code";
const MAX_VERIFICATION_ATTEMPTS = 5;
const CODE_TTL_MS = 10 * 60 * 1000;

interface PendingCode {
  email: string;
  code: string;
  expiresAt: number;
  attempts: number;
}

export class LocalAuthService implements AuthService {
  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_USER);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async sendVerificationCode(email: string): Promise<{ code: string; isNewUser: boolean }> {
    const cleanEmail = email.trim().toLowerCase();
    // Generate simulated 6-digit code for demo mode
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const isNewUser = !localStorage.getItem(`growwise_user_${cleanEmail}`);

    // Replacing any previous pending code also resets the attempt counter (resend).
    const pending: PendingCode = {
      email: cleanEmail,
      code,
      expiresAt: Date.now() + CODE_TTL_MS,
      attempts: 0,
    };
    localStorage.setItem(STORAGE_KEY_PENDING_CODE, JSON.stringify(pending));

    return { code, isNewUser };
  }

  async verifyCode(email: string, code: string): Promise<{ user: User; token: string }> {
    const rawPending = localStorage.getItem(STORAGE_KEY_PENDING_CODE);
    const cleanEmail = email.trim().toLowerCase();
    const trimmedCode = code.trim();

    // Accept valid unexpired generated code. The shortcut code "123456" is
    // strictly limited to local dev builds (import.meta.env.DEV).
    let isValid = false;
    let pending: PendingCode | null = null;
    if (rawPending) {
      try {
        const parsed = JSON.parse(rawPending) as Partial<PendingCode>;
        if (
          typeof parsed.email === "string" &&
          typeof parsed.code === "string" &&
          typeof parsed.expiresAt === "number"
        ) {
          pending = {
            email: parsed.email,
            code: parsed.code,
            expiresAt: parsed.expiresAt,
            attempts: typeof parsed.attempts === "number" ? parsed.attempts : 0,
          };
        }
      } catch {
        pending = null;
      }
    }

    if (pending && pending.email === cleanEmail) {
      if (Date.now() > pending.expiresAt) {
        localStorage.removeItem(STORAGE_KEY_PENDING_CODE);
        throw new Error("Verification code has expired. Please request a new code.");
      }

      if (pending.attempts >= MAX_VERIFICATION_ATTEMPTS) {
        localStorage.removeItem(STORAGE_KEY_PENDING_CODE);
        throw new Error("Too many invalid attempts. Please request a new verification code.");
      }

      if (pending.code === trimmedCode) {
        isValid = true;
      } else {
        const nextAttempts = pending.attempts + 1;
        if (nextAttempts >= MAX_VERIFICATION_ATTEMPTS) {
          localStorage.removeItem(STORAGE_KEY_PENDING_CODE);
          throw new Error("Too many invalid attempts. Please request a new verification code.");
        }
        localStorage.setItem(
          STORAGE_KEY_PENDING_CODE,
          JSON.stringify({ ...pending, attempts: nextAttempts })
        );
      }
    }

    if (!isValid && import.meta.env.DEV && trimmedCode === "123456") {
      isValid = true;
    }

    if (!isValid) {
      throw new Error(
        import.meta.env.DEV
          ? "Invalid or expired 6-digit verification code. (Dev hint: 123456)"
          : "Invalid or expired 6-digit verification code."
      );
    }

    // Retrieve or create user profile
    let user: User;
    const existingRaw = localStorage.getItem(`growwise_user_${cleanEmail}`);
    if (existingRaw) {
      user = JSON.parse(existingRaw);
    } else {
      user = {
        id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        email: cleanEmail,
        name: cleanEmail.split("@")[0].replace(/[^a-zA-Z0-9]/g, " "),
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(`growwise_user_${cleanEmail}`, JSON.stringify(user));
    }

    const token = `gw_demo_token_${Date.now()}`;
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEY_TOKEN, token);
    localStorage.removeItem(STORAGE_KEY_PENDING_CODE);

    return { user, token };
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    localStorage.removeItem(STORAGE_KEY_PENDING_CODE);
  }
}

export const authService = new LocalAuthService();
