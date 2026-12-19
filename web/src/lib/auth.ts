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

    // Store in localStorage for verification check
    localStorage.setItem(
      STORAGE_KEY_PENDING_CODE,
      JSON.stringify({
        email: cleanEmail,
        code,
        expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      })
    );

    return { code, isNewUser };
  }

  async verifyCode(email: string, code: string): Promise<{ user: User; token: string }> {
    const rawPending = localStorage.getItem(STORAGE_KEY_PENDING_CODE);
    const cleanEmail = email.trim().toLowerCase();

    // Accept valid unexpired generated code or standard demo bypass '123456'
    let isValid = false;
    if (rawPending) {
      try {
        const pending = JSON.parse(rawPending);
        const notExpired = typeof pending.expiresAt === "number" && Date.now() <= pending.expiresAt;
        if (pending.email === cleanEmail && pending.code === code.trim() && notExpired) {
          isValid = true;
        }
      } catch {
        // Fall back to demo check
      }
    }

    if (code.trim() === "123456") {
      isValid = true;
    }

    if (!isValid) {
      throw new Error("Invalid or expired 6-digit verification code. (Hint for demo: 123456)");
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
