import { describe, expect, it } from "vitest";
import { calculateAdx, calculateAtr, calculateBollingerBands, calculateMacd, calculateMfi, calculateObv, calculateRoc, calculateStochastic, calculateStochasticRsi, calculateVolumeSma, calculateVwap } from "../../src/core/indicators/advanced-calculations";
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

  it("accepts custom MACD periods through the registry", () => {
    const values = Array.from({ length: 50 }, (_, index) => 100 + Math.sin(index / 3) * 5 + index / 4);
    const standard = indicatorRegistry.calculate("macd", values);
    const custom = indicatorRegistry.calculate("macd", values, { period: 10, fastPeriod: 5, slowPeriod: 10, signalPeriod: 3 });
    expect(custom.values).not.toEqual(standard.values);
    expect(custom.series?.signal).toHaveLength(values.length);
    expect(custom.series?.histogram).toHaveLength(values.length);
    expect(() => indicatorRegistry.calculate("macd", values, { period: 10, fastPeriod: 12, slowPeriod: 10, signalPeriod: 3 })).toThrow(RangeError);
  });

  it("accepts custom Bollinger deviation multiplier through the registry", () => {
    const values = [10, 12, 9, 14, 11, 15, 13];
    const standard = indicatorRegistry.calculate("bollinger", values, { period: 3, standardDeviations: 2 });
    const narrow = indicatorRegistry.calculate("bollinger", values, { period: 3, standardDeviations: 1 });
    expect(narrow.series?.upper?.[2]).toBeLessThan(standard.series?.upper?.[2] ?? Infinity);
    expect(narrow.series?.lower?.[2]).toBeGreaterThan(standard.series?.lower?.[2] ?? -Infinity);
  });
});

describe("expanded momentum, trend and volume indicators", () => {
  const highs = [11, 12, 13, 14, 15, 16, 17, 18];
  const lows = [9, 10, 11, 12, 13, 14, 15, 16];
  const closes = [10, 11, 12, 13, 14, 15, 16, 17];
  const volumes = [100, 110, 120, 130, 140, 150, 160, 170];

  it("calculates stochastic %K and %D", () => {
    const result = calculateStochastic({ highs, lows, closes }, 3, 2, 2);
    expect(result.k).toHaveLength(closes.length);
    expect(result.d[result.d.length - 1]).not.toBeNull();
  });
  it("calculates Stochastic RSI with two aligned output lines", () => {
    const result = calculateStochasticRsi(closes, 2, 3, 2, 2);
    expect(result.k).toHaveLength(closes.length);
    expect(result.d.at(-1)).not.toBeNull();
  });
  it("calculates ADX and directional movement lines", () => {
    const result = calculateAdx({ highs, lows, closes }, 2);
    expect(result.plusDi[result.plusDi.length - 1]).not.toBeNull();
    expect(result.minusDi[result.minusDi.length - 1]).not.toBeNull();
    expect(result.adx[result.adx.length - 1]).not.toBeNull();
  });
  it("calculates VWAP, OBV, MFI and ROC", () => {
    expect(calculateVwap({ highs, lows, closes }, volumes)[closes.length - 1]).not.toBeNull();
    expect(calculateObv(closes, volumes)).toHaveLength(closes.length);
    expect(calculateMfi({ highs, lows, closes }, volumes, 2)[closes.length - 1]).not.toBeNull();
    expect(calculateRoc(closes, 2).at(-1)).toBeCloseTo(100 * (17 / 15 - 1));
  });
});
