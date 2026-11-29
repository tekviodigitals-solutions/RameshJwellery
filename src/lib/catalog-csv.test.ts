import { describe, expect, it } from "vitest";
import { catalogHeaders, csvCell, readCatalogCsv } from "./catalog-csv";

const header = catalogHeaders.join(",");
describe("product CSV", () => {
  it("preserves commas and escaped quotes", () => {
    expect(
      readCatalogCsv(
        `${header}\r\nS1,"Ring, ""Round""",Rings,gold_22k,2,100,https://example.com/ring.jpg\r\n`,
      )[0]?.[1],
    ).toBe('Ring, "Round"');
  });
  it("rejects broken format", () => {
    expect(() => readCatalogCsv("sku,name\nS1,Ring")).toThrow();
    expect(() => readCatalogCsv(`${header}\nS1,"Ring`)).toThrow();
  });
  it("neutralises spreadsheet formulas", () => {
    expect(csvCell("  =SUM(1,2)")).toBe(`"'  =SUM(1,2)"`);
    expect(csvCell("Ring")).toBe(`"Ring"`);
  });
});
