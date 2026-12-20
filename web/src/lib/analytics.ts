/**
 * Optional, privacy-friendly, cookie-free analytics loader (Plausible-style).
 * Disabled by default: does nothing unless `VITE_ANALYTICS_DOMAIN` is explicitly set.
 */
export function initOptionalAnalytics(): void {
  const domain = import.meta.env.VITE_ANALYTICS_DOMAIN?.trim();
  if (!domain) return;

  if (document.querySelector('script[data-growwise-analytics="true"]')) return;

  const script = document.createElement("script");
  script.defer = true;
  script.setAttribute("data-domain", domain);
  script.setAttribute("data-growwise-analytics", "true");
  script.src = "https://plausible.io/js/script.js";
  document.head.appendChild(script);
}
