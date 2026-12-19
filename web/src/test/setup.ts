import "@testing-library/jest-dom/vitest";

// Recharts ResponsiveContainer relies on ResizeObserver, which jsdom omits.
if (typeof globalThis.ResizeObserver === "undefined") {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}
