import { describe, expect, it } from "vitest";
import { calculateEma, calculateRsi, calculateSma } from "../../src/core/indicators/calculations";
import { indicatorRegistry } from "../../src/core/indicators/registry";

describe("indicator calculations", () => {
  it("calculates SMA and keeps warm-up values null", () => {
    expect(calculateSma({ values: [1, 2, 3, 4] }, { period: 3 }).values).toEqual([null, null, 2, 3]);
  });

  it("calculates EMA seeded by the first-period SMA", () => {
    expect(calculateEma({ values: [1, 2, 3, 4] }, { period: 3 }).values).toEqual([null, null, 2, 3]);
  });

  it("calculates Wilder RSI and handles a flat series", () => {
    const result = calculateRsi({ values: [5, 5, 5, 5] }, { period: 2 }).values;
    expect(result.slice(0, 2)).toEqual([null, null]);
    expect(result[2]).toBe(50);
    expect(result[3]).toBe(50);
  });

  it("exposes all registered indicators and validates periods", () => {
    expect(indicatorRegistry.getAll().map(({ id }) => id)).toEqual([
      "sma", "ema", "rsi", "macd", "atr", "bollinger", "volumeSma", "stochRsi", "adx", "vwap", "obv", "stochastic", "mfi", "roc"
    ]);
    expect(() => indicatorRegistry.calculate("rsi", [1, 2, 3], 1)).toThrow(RangeError);
  });

  it("rejects non-finite input values", () => {
    expect(() => calculateSma({ values: [1, Number.NaN] }, { period: 2 })).toThrow(TypeError);
  });
});
