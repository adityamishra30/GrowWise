import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const SITE_URL = "https://growwise.in";

const PUBLIC_ROUTES = [
  "/",
  "/compare",
  "/goal-planner",
  "/calculators/fd",
  "/calculators/rd",
  "/calculators/sip",
  "/calculators/lumpsum",
  "/calculators/ppf",
  "/real-returns",
  "/inflation",
  "/rates",
  "/learn",
  "/methodology",
  "/about",
  "/data-sources",
  "/disclaimer",
  "/privacy",
  "/terms",
];

const urls = PUBLIC_ROUTES.map((route) => `  <url><loc>${SITE_URL}${route}</loc></url>`).join("\n");
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

const outPath = resolve(process.cwd(), "web/public/sitemap.xml");
writeFileSync(outPath, xml, "utf8");
console.log(`Generated ${outPath} with ${PUBLIC_ROUTES.length} routes.`);
