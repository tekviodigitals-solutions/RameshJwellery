import { describe, expect, it } from "vitest";
import { productPrice, metalValue, type MetalRates } from "./pricing";

const rates: MetalRates = {
  gold_24k_buy: 100,
  gold_24k_sell: 200,
  gold_22k_buy: 90,
  gold_22k_sell: 180,
  gold_18k_buy: 70,
  gold_18k_sell: 150,
  silver_buy: 1,
  silver_sell: 2,
};

describe("pricing", () => {
  it("uses the selling rate, not the buying rate, for customer prices", () => {
    expect(productPrice(rates, "gold_24k", 1, 0)).toBe(200);
  });
  it("updates when the admin changes the selling rate", () => {
    expect(productPrice({ ...rates, gold_24k_sell: 250 }, "gold_24k", 1, 0)).toBe(250);
  });
  it("adds making charge to weight × rate", () => {
    expect(productPrice(rates, "gold_22k", 10, 500)).toBe(2300);
  });
  it("calculator multiplies rate by weight", () => {
    expect(metalValue(110, 3)).toBe(330);
  });
});

describe("storefront estimates", () => {
  it("withholds missing and nonpositive rates", () => {
    expect(productPrice({ ...rates, silver_sell: 0 }, "silver", 10, 50)).toBeNull();
    expect(productPrice({ ...rates, silver_sell: Number.NaN }, "silver", 10, 50)).toBeNull();
  });
  it("rounds fractional grams and rates to paise once", () => {
    expect(productPrice({ ...rates, silver_sell: 91.53 }, "silver", 1.234, 20.25)).toBe(133.2);
  });
  it("rejects invalid weight and making charges", () => {
    expect(productPrice(rates, "silver", -1, 50)).toBeNull();
    expect(productPrice(rates, "silver", 1, -50)).toBeNull();
  });
});
