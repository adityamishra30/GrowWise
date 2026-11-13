# Stitch Design Exports & Reference Repository

This directory (`docs/design/`) is the designated landing drop for exported artifacts from Google Stitch / design prototypes.

## Accepted Artifacts

- `DESIGN.md` (Design specifications, style tokens, and UX guidelines)
- `code.html` (Prototype HTML export from Stitch)
- Screenshots and mockups (`.png`, `.jpg`, `.svg`)

## STRICT ENGINEERING POLICY

> **VISUAL REFERENCE ONLY: NEVER SHIP GENERATED CODE DIRECTLY**

1. The prototype code (`code.html` or inline export scripts) is purely a visual and layout reference.
2. **Never** import, copy-paste, or ship raw Stitch-generated HTML/JS into `web/src/` or `engine/src/`.
3. All production UI components must be manually and cleanly implemented using:
   - React + TypeScript
   - Tailwind CSS design tokens (`tailwind.config.js`)
   - Recharts for data visualization
   - `@fontsource-variable/inter` for typography
   - `@growwise/engine` for mathematical logic
