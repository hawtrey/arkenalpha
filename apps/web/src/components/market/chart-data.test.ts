import { describe, expect, it } from "vitest";
import { fromMarket } from "./chart-data";

const MARKET = {
  name: "S&P 500",
  closes: [5000, 4800, 5500],
  from: "2025-12-08",
  to: "2026-12-08",
};

describe("fromMarket", () => {
  it("lleva el primer cierre a 100 y conserva la variación", () => {
    const values = fromMarket(MARKET).values;
    [100, 96, 110].forEach((value, i) => {
      expect(values[i]).toBeCloseTo(value);
    });
  });

  it("cita el índice, la fecha del último cierre y la fuente", () => {
    const { caption, label } = fromMarket(MARKET);
    expect(caption).toMatch(
      /^S&P 500, último año, cierre del 8 dic 2026\. Fuente: S&P Dow Jones Indices vía FRED\.$/,
    );
    expect(label).toMatch(/\+10,0\s%/);
  });
});
