import { calculateEma, calculateRsi, calculateSma } from "./calculations";
import { calculateAtr, calculateBollingerBands, calculateMacd, calculateVolumeSma } from "./advanced-calculations";
import type { IndicatorDefinition, IndicatorId, IndicatorOutput } from "./types";

export interface IndicatorContext {
  readonly highs?: readonly number[];
  readonly lows?: readonly number[];
  readonly volumes?: readonly number[];
}

const definitions: readonly IndicatorDefinition[] = [
  { id: "sma", name: "Simple Moving Average", description: "Arithmetic moving average.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "ema", name: "Exponential Moving Average", description: "Moving average seeded by the first-period SMA.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "rsi", name: "Relative Strength Index", description: "Wilder RSI oscillator on a 0–100 scale.", defaultParameters: { period: 14 }, minPeriod: 2, maxPeriod: 500 },
  { id: "macd", name: "MACD", description: "Moving Average Convergence Divergence: MACD line, signal line and histogram (12, 26, 9).", defaultParameters: { period: 26 }, minPeriod: 2, maxPeriod: 500 },
  { id: "atr", name: "Average True Range", description: "Wilder ATR based on high, low and previous close.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "bollinger", name: "Bollinger Bands", description: "SMA basis with upper and lower standard-deviation bands (20, 2).", defaultParameters: { period: 20 }, minPeriod: 2, maxPeriod: 500 },
  { id: "volumeSma", name: "Volume SMA", description: "Simple moving average of traded volume.", defaultParameters: { period: 20 }, minPeriod: 1, maxPeriod: 500 }
];

export class IndicatorRegistry {
  getAll(): readonly IndicatorDefinition[] {
    return definitions;
  }

  get(id: IndicatorId): IndicatorDefinition | undefined {
    return definitions.find((definition) => definition.id === id);
  }

  calculate(id: IndicatorId, values: readonly number[], period?: number, context: IndicatorContext = {}): IndicatorOutput {
    const definition = this.get(id);
    if (!definition) throw new RangeError(`Unknown indicator: ${id}`);
    const selectedPeriod = period ?? definition.defaultParameters.period;
    if (!Number.isInteger(selectedPeriod) || selectedPeriod < definition.minPeriod || selectedPeriod > definition.maxPeriod) {
      throw new RangeError(`Period for ${id} must be between ${definition.minPeriod} and ${definition.maxPeriod}.`);
    }

    switch (id) {
      case "sma": return calculateSma({ values }, { period: selectedPeriod });
      case "ema": return calculateEma({ values }, { period: selectedPeriod });
      case "rsi": return calculateRsi({ values }, { period: selectedPeriod });
      case "macd": {
        const result = calculateMacd(values);
        return { values: result.macd, series: { signal: result.signal, histogram: result.histogram } };
      }
      case "atr": {
        if (!context.highs || !context.lows) throw new TypeError("ATR requires high and low candle series in the indicator context.");
        return { values: calculateAtr({ highs: context.highs, lows: context.lows, closes: values }, selectedPeriod) };
      }
      case "bollinger": {
        const result = calculateBollingerBands(values, selectedPeriod);
        return { values: result.middle, series: { upper: result.upper, lower: result.lower } };
      }
      case "volumeSma": {
        const volumes = context.volumes ?? values;
        return { values: calculateVolumeSma(volumes, selectedPeriod) };
      }
    }
  }
}

export const indicatorRegistry = new IndicatorRegistry();
