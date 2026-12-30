import { describe, expect, it } from "vitest";
import { calculateAtr, calculateBollingerBands, calculateMacd, calculateVolumeSma } from "../../src/core/indicators/advanced-calculations";
import { indicatorRegistry } from "../../src/core/indicators/registry";

describe("advanced indicator calculations", () => {
  it("calculates MACD, signal and histogram with aligned warm-up values", () => {
    const result = calculateMacd(Array.from({ length: 40 }, (_, index) => 100 + index));
    expect(result.macd).toHaveLength(40);
    expect(result.signal).toHaveLength(40);
    expect(result.histogram).toHaveLength(40);
    expect(result.macd[24]).toBeNull();
    expect(result.macd[25]).not.toBeNull();
    expect(result.signal[32]).toBeNull();
    expect(result.signal[33]).not.toBeNull();
    expect(result.histogram[33]).not.toBeNull();
  });

  it("calculates Wilder ATR from high, low and close", () => {
    const result = calculateAtr({
      highs: [12, 14, 15, 16],
      lows: [10, 11, 12, 13],
      closes: [11, 13, 14, 15]
    }, 2);
    expect(result.slice(0, 1)).toEqual([null]);
    expect(result[1]).toBe(2.5);
    expect(result[2]).toBe(2.75);
  });

  it("calculates Bollinger bands around the SMA", () => {
    const result = calculateBollingerBands([1, 2, 3, 4], 3, 2);
    expect(result.middle).toEqual([null, null, 2, 3]);
    expect(result.upper[2]).toBeCloseTo(3.632993, 5);
    expect(result.lower[2]).toBeCloseTo(0.367006, 5);
  });

  it("calculates volume SMA and rejects negative volume", () => {
    expect(calculateVolumeSma([10, 20, 30], 2)).toEqual([null, 15, 25]);
    expect(() => calculateVolumeSma([10, -1], 2)).toThrow(RangeError);
  });

  it("registers advanced indicators and requires OHLC context for ATR", () => {
    expect(indicatorRegistry.getAll().map(({ id }) => id)).toContain("macd");
    expect(indicatorRegistry.getAll().map(({ id }) => id)).toContain("bollinger");
    expect(() => indicatorRegistry.calculate("atr", [10, 11, 12], 2)).toThrow(TypeError);
    expect(indicatorRegistry.calculate("volumeSma", [10, 20, 30], 2).values).toEqual([null, 15, 25]);
  });
});
