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
      boxShadow: {
        // Used widely in the UI but previously undefined, so it rendered nothing.
        xs: "0 1px 2px 0 rgb(15 23 42 / 0.04)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        // Replaces the tailwindcss-animate class names the markup used without
        // the plugin installed, which meant dropdowns and toasts never animated.
        "fade-in": "fade-in 150ms ease-out",
        "scale-in": "scale-in 150ms ease-out",
        "slide-up": "slide-up 200ms ease-out",
      },
    },
  },
  plugins: [],
};
