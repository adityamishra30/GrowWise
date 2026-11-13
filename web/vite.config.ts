import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@growwise/engine": path.resolve(__dirname, "../engine/src/index.ts"),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
