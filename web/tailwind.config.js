/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter Variable'", "sans-serif"],
      },
      colors: {
        page: "var(--color-page)",
        card: "var(--color-card)",
        border: "var(--color-border)",
        body: "var(--color-text)",
        muted: "var(--color-text-muted)",
        primary: {
          DEFAULT: "var(--color-primary)",
          hover: "var(--color-primary-hover)",
          fg: "var(--color-primary-fg)",
        },
        semantic: {
          gain: "#059669",
          loss: "#DC2626",
          warning: "#D97706",
        },
        instrument: {
          fd: "#2563EB",
          rd: "#0D9488",
          sip: "#16A34A",
          ppf: "#7C3AED",
          lumpsum: "#4F46E5",
        },
      },
      borderRadius: {
        card: "16px",
        control: "8px",
        pill: "9999px",
      },
      fontSize: {
        // Enforce min 14px body text, never below 12px anywhere
        xs: ["12px", { lineHeight: "16px" }],
        sm: ["14px", { lineHeight: "20px" }],
        base: ["16px", { lineHeight: "24px" }],
        lg: ["18px", { lineHeight: "28px" }],
        xl: ["20px", { lineHeight: "28px" }],
        "2xl": ["24px", { lineHeight: "32px" }],
        "3xl": ["30px", { lineHeight: "36px" }],
        "4xl": ["36px", { lineHeight: "40px" }],
      },
      maxWidth: {
        container: "1440px",
      },
    },
  },
  plugins: [],
};
