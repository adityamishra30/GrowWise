import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export interface RouteSeoEntry {
  title: string;
  description: string;
}

const SITE_URL = "https://growwise.in";

export const ROUTE_SEO: Record<string, RouteSeoEntry> = {
  "/": {
    title: "GrowWise India - Compare FD, RD, SIP & PPF after tax and inflation",
    description:
      "Compare Indian investments side by side using real post-tax, inflation-adjusted returns in today's rupees. No sign-up required.",
  },
  "/compare": {
    title: "FD vs RD vs SIP vs PPF Comparator - real returns | GrowWise India",
    description:
      "Compare Bank FD, RD, Equity SIP, and Govt PPF on identical cash flows with RBI quarterly compounding, Finance Act 2024 tax, and CPI inflation.",
  },
  "/goal-planner": {
    title: "Goal Planner - monthly savings after tax & inflation | GrowWise India",
    description:
      "Work backwards from your House, Car, Wedding, Education, or Retirement goal to find the monthly deposit needed across RD, FD, SIP, and PPF.",
  },
  "/calculators/fd": {
    title: "FD Calculator - see returns after tax and inflation | GrowWise India",
    description:
      "Calculate Bank Fixed Deposit maturity with quarterly compounding, marginal slab tax + 4% cess, and inflation-adjusted real purchasing power.",
  },
  "/calculators/rd": {
    title: "RD Calculator - see returns after tax and inflation | GrowWise India",
    description:
      "Calculate Recurring Deposit returns with Indian bank quarterly compounding, slab-rate tax, and real value in today's rupees.",
  },
  "/calculators/sip": {
    title: "SIP Calculator - see returns after tax and inflation | GrowWise India",
    description:
      "Calculate Mutual Fund SIP returns net of expense ratio, Section 112A LTCG tax (12.5% above ₹1.25L), and CPI inflation.",
  },
  "/calculators/lumpsum": {
    title: "Lumpsum Calculator - see returns after tax and inflation | GrowWise India",
    description:
      "Calculate equity mutual fund lumpsum growth net of fund expense ratio, Section 112A / 111A capital gains tax, and inflation.",
  },
  "/calculators/ppf": {
    title: "PPF Calculator - 15-year tax-free EEE & real returns | GrowWise India",
    description:
      "Calculate Public Provident Fund returns at the notified rate with the ₹1,50,000 annual cap, 15-year lock-in, and inflation-adjusted real value.",
  },
  "/real-returns": {
    title: "Real Returns Calculator - post-tax & CPI adjusted | GrowWise India",
    description:
      "Convert nominal interest rates into real purchasing-power returns after income tax slab, cess, and geometric CPI inflation.",
  },
  "/inflation": {
    title: "Inflation Calculator India - future cost in rupees | GrowWise India",
    description:
      "See how CPI inflation erodes purchasing power and estimate the future rupee cost of today's expenses.",
  },
  "/rates": {
    title: "Benchmark Rates & Assumptions | GrowWise India",
    description:
      "View the illustrative bank FD/RD rates, notified PPF rate, equity return assumptions, and CPI benchmark used across GrowWise.",
  },
  "/learn": {
    title: "Learn Tax & Compounding Basics | GrowWise India",
    description:
      "Understand RBI quarterly compounding, Section 112A equity LTCG, FD/RD slab tax, and why real returns matter more than headline rates.",
  },
  "/methodology": {
    title: "Calculation Methodology & Formulas | GrowWise India",
    description:
      "Inspect the exact compounding, tax, step-up, XIRR, and inflation formulas powering the open GrowWise calculation engine.",
  },
  "/about": {
    title: "About GrowWise India",
    description:
      "Why GrowWise India exists: transparent, client-side financial math showing what Indian savers keep after tax and inflation.",
  },
  "/data-sources": {
    title: "Data Sources & Regulatory Audit | GrowWise India",
    description:
      "Primary statutory authorities, gazette notifications, and illustrative benchmark dates behind GrowWise defaults.",
  },
  "/disclaimer": {
    title: "Regulatory & Educational Disclaimer | GrowWise India",
    description:
      "Educational disclaimer: GrowWise India is not a SEBI-registered investment adviser. All rates and projections are illustrative.",
  },
  "/privacy": {
    title: "Privacy Policy (Draft) | GrowWise India",
    description:
      "Client-side calculation privacy, localStorage usage, demo authentication notice, and optional cookie-free analytics disclosure.",
  },
  "/terms": {
    title: "Terms of Use (Draft) | GrowWise India",
    description: "Draft terms governing the use of GrowWise India educational calculators.",
  },
  "/login": {
    title: "Demo Sign In | GrowWise India",
    description: "Local browser-only demo sign in for saving GrowWise comparison scenarios.",
  },
  "/register": {
    title: "Create Demo Account | GrowWise India",
    description: "Create a local browser-only demo profile in GrowWise India.",
  },
  "/verify": {
    title: "Verify Demo OTP | GrowWise India",
    description: "Verify your local demo OTP in GrowWise India.",
  },
  "/profile": {
    title: "Profile & Saved Scenarios | GrowWise India",
    description: "Manage your default tax slab, inflation preference, and saved scenarios.",
  },
};

const DEFAULT_SEO: RouteSeoEntry = ROUTE_SEO["/"];

function setMetaTag(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, value);
    }
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/**
 * Updates document title, meta description, Open Graph, Twitter tags, and
 * canonical URL on every client-side route change.
 */
export function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const seo = ROUTE_SEO[pathname] ?? DEFAULT_SEO;
    const canonicalUrl = `${SITE_URL}${pathname === "/" ? "/" : pathname}`;

    document.title = seo.title;
    setMetaTag('meta[name="description"]', { name: "description" }, seo.description);
    setMetaTag('meta[property="og:title"]', { property: "og:title" }, seo.title);
    setMetaTag('meta[property="og:description"]', { property: "og:description" }, seo.description);
    setMetaTag('meta[property="og:type"]', { property: "og:type" }, "website");
    setMetaTag('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    setMetaTag('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', { name: "twitter:title" }, seo.title);
    setMetaTag('meta[name="twitter:description"]', { name: "twitter:description" }, seo.description);
    setCanonical(canonicalUrl);
  }, [pathname]);

  return null;
}
