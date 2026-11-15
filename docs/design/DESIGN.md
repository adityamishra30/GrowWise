# GrowWise Design System Tokens & Guidelines (from Stitch)

Source Project: `projects/4030509579303822373`
Theme Name: Vedic Pragmatism

```yaml
colors:
  surface: '#f8f9ff'
  surface-dim: '#ccdbf3'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d5e3fc'
  on-surface: '#0d1c2e'
  on-surface-variant: '#47464f'
  inverse-surface: '#233144'
  inverse-on-surface: '#eaf1ff'
  outline: '#787680'
  outline-variant: '#c8c5d0'
  surface-tint: '#5b598c'
  primary: '#070235'
  on-primary: '#ffffff'
  primary-container: '#1e1b4b'
  on-primary-container: '#8683ba'
  inverse-primary: '#c4c1fb'
  secondary: '#006c4a'
  on-secondary: '#ffffff'
  secondary-container: '#82f5c1'
  on-secondary-container: '#00714e'
  tertiary: '#170700'
  on-tertiary: '#ffffff'
  tertiary-container: '#381a00'
  on-tertiary-container: '#cf7100'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e3dfff'
  primary-fixed-dim: '#c4c1fb'
  on-primary-fixed: '#181445'
  on-primary-fixed-variant: '#444173'
  secondary-fixed: '#85f8c4'
  secondary-fixed-dim: '#68dba9'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005137'
  tertiary-fixed: '#ffdcc3'
  tertiary-fixed-dim: '#ffb77d'
  on-tertiary-fixed: '#2f1500'
  on-tertiary-fixed-variant: '#6e3900'
  background: '#f8f9ff'
  on-background: '#0d1c2e'
  surface-variant: '#d5e3fc'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
  numeric-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  numeric-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
```

## Brand & Style
The brand personality projects quiet authority, mathematical honesty, and institutional trustworthiness. Targeting Indian retail investors—ranging from first-time salaried professionals deciphering their first tax declaration to seasoned wealth-builders evaluating opportunity costs—the interface eliminates speculative gamification. It balances empirical clarity with pedagogical guidance. The UI evokes transparency, intellectual reassurance, and fiscal prudence.

The visual style unites **Corporate / Modern Precision** with **Functional Minimalism**. Data visualization takes precedence over decorative illustration. The interface uses generous whitespace, structural hierarchy, and calm, non-coercive micro-interactions to transform complex post-tax, inflation-adjusted calculations into immediately decipherable wealth trajectories.

## Colors
The palette is rooted in institutional credibility, financial vitality, and contextual clarity. 

- **Primary Canvas & Chrome:** Grounded by Deep Indigo (`#1E1B4B`), conveying sovereign institutional security. Secondary indigo shades (`#312E81`, `#4338CA`) provide functional depth and interactive focus states.
- **Performance & Health Metrics:** Emerald Green (`#059669` / `#10B981`) denotes real growth, capital appreciation, and compounding momentum. Coral Red (`#DC2626` / `#EF4444`) is strictly reserved for value erosion: capital loss, income tax deductions, and purchasing power destruction due to inflation. Warm Amber (`#D97706` / `#F59E0B`) serves as an educational cautionary state for lock-in periods, market volatility warnings, and regulatory nuances.
- **Instrument Categorization:** To avoid cognitive overload during comparative evaluations, instruments maintain distinct categorical identities:
  - Fixed Deposit (FD): Royal Blue (`#2563EB`)
  - Recurring Deposit (RD): Teal (`#0D9488`)
  - Systematic Investment Plan (SIP / Equity Mutual Funds): Vibrant Green (`#16A34A`)
  - Public Provident Fund (PPF): Regal Purple (`#7C3AED`)
  - Lumpsum / Debt Securities: Indigo (`#4F46E5`)
- **Surfaces & Borders:** Neutral surfaces rest on an ultra-light slate foundation (`#F8FAFC` base, `#FFFFFF` elevated cards), framed with structural hairline borders (`#E2E8F0`). In dark environments, surfaces migrate to Slate-900 (`#0F172A`) with card boundaries at `#1E293B`.
