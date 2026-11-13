import { describe, it } from "vitest";

describe("Phase 1 Known-Value Benchmark Test Suite (Target Implementations)", () => {
  it.todo("FD ₹10,000 at 7%, quarterly compounding, 1 year ≈ ₹10,718.59");

  it.todo("Lumpsum ₹1,00,000 at 12% for 10 years ≈ ₹3,10,584.82");

  it.todo(
    "FD tax: ₹1,00,000 at 7% for 1 year at the 30% slab + 4% cess leaves the post-tax gain at about ₹4,943.9"
  );

  it.todo("PPF: annual deposits are capped at ₹1,50,000 and the excess is rejected");

  it.todo("Real value = post-tax value ÷ (1 + inflation)^years");

  it.todo(
    "Equity tax: LTCG 12.5% above ₹1.25 lakh plus cess; STCG 20% for holdings under 12 months"
  );
});
