#!/usr/bin/env node
/**
 * Fails if any source file under web/src uses Tailwind arbitrary font sizes
 * smaller than 12px (text-[9px], text-[10px], text-[11px]).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd(), "web/src");
const PATTERN = /text-\[(?:[0-9]|1[01])px\]/g;
const EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".css"]);

const violations = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (EXTS.has(path.extname(entry.name))) {
      const content = fs.readFileSync(full, "utf8");
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        const matches = line.match(PATTERN);
        if (matches) {
          violations.push(`${path.relative(process.cwd(), full)}:${idx + 1}: ${matches.join(", ")}`);
        }
      });
    }
  }
}

walk(ROOT);

if (violations.length > 0) {
  console.error("Found font-size classes smaller than 12px (use text-xs or larger):");
  for (const v of violations) console.error("  " + v);
  process.exit(1);
}

console.log("Min font-size check passed (no classes below 12px in web/src).");
