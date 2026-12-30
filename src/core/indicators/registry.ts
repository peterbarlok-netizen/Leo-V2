import { calculateEma, calculateRsi, calculateSma } from "./calculations";
import { calculateAdx, calculateAtr, calculateBollingerBands, calculateMacd, calculateMfi, calculateObv, calculateRoc, calculateStochastic, calculateStochasticRsi, calculateVolumeSma, calculateVwap } from "./advanced-calculations";
import type { IndicatorDefinition, IndicatorId, IndicatorOutput, IndicatorParameters } from "./types";

export interface IndicatorContext {
  readonly highs?: readonly number[];
  readonly lows?: readonly number[];
  readonly volumes?: readonly number[];
}

const definitions: readonly IndicatorDefinition[] = [
  { id: "sma", name: "Simple Moving Average", description: "Arithmetic moving average.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "ema", name: "Exponential Moving Average", description: "Exponential moving average seeded by the first-period SMA.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "rsi", name: "Relative Strength Index", description: "Wilder RSI oscillator on a 0–100 scale.", defaultParameters: { period: 14 }, minPeriod: 2, maxPeriod: 500 },
  { id: "macd", name: "MACD", description: "MACD line, signal line and histogram with individually configurable EMA periods.", defaultParameters: { period: 26, fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 }, minPeriod: 2, maxPeriod: 500 },
  { id: "atr", name: "Average True Range", description: "Wilder ATR based on high, low and previous close.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "bollinger", name: "Bollinger Bands", description: "SMA basis with configurable standard-deviation bands.", defaultParameters: { period: 20, standardDeviations: 2 }, minPeriod: 2, maxPeriod: 500 },
  { id: "volumeSma", name: "Volume SMA", description: "Simple moving average of traded volume.", defaultParameters: { period: 20 }, minPeriod: 1, maxPeriod: 500 },
  { id: "stochRsi", name: "Stochastic RSI", description: "Stochastic oscillator applied to RSI, with smoothed %K and %D lines.", defaultParameters: { period: 14, rsiPeriod: 14, stochasticPeriod: 14, smoothK: 3, smoothD: 3, overbought: 80, oversold: 20 }, minPeriod: 2, maxPeriod: 500 },
  { id: "adx", name: "ADX / DMI", description: "Trend strength with positive and negative directional indicators.", defaultParameters: { period: 14 }, minPeriod: 2, maxPeriod: 500 },
  { id: "vwap", name: "VWAP", description: "Cumulative volume-weighted average typical price over the supplied data window.", defaultParameters: { period: 1 }, minPeriod: 1, maxPeriod: 1 },
  { id: "obv", name: "OBV", description: "Cumulative volume flow based on close-to-close direction.", defaultParameters: { period: 1 }, minPeriod: 1, maxPeriod: 1 },
  { id: "stochastic", name: "Stochastic", description: "Smoothed %K and %D oscillator based on the high-low range.", defaultParameters: { period: 14, fastPeriod: 3, signalPeriod: 3 }, minPeriod: 1, maxPeriod: 500 },
  { id: "mfi", name: "MFI", description: "Money Flow Index combines typical price direction and volume.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "roc", name: "ROC", description: "Rate of Change measures percentage price momentum over a lookback period.", defaultParameters: { period: 12 }, minPeriod: 1, maxPeriod: 500 }
];

function resolveParameters(id: IndicatorId, input?: number | IndicatorParameters): IndicatorParameters {
  const definition = definitions.find((item) => item.id === id)!;
  const parameters = typeof input === "number" ? { ...definition.defaultParameters, period: input } : { ...definition.defaultParameters, ...input };
  if (!Number.isInteger(parameters.period) || parameters.period < definition.minPeriod || parameters.period > definition.maxPeriod) {
    throw new RangeError(`Period for ${id} must be an integer between ${definition.minPeriod} and ${definition.maxPeriod}.`);
  }
  if (id === "macd") {
    const { fastPeriod = 12, slowPeriod = 26, signalPeriod = 9 } = parameters;
    if (![fastPeriod, slowPeriod, signalPeriod].every((value) => Number.isInteger(value) && value >= 1 && value <= 500) || fastPeriod >= slowPeriod) {
      throw new RangeError("MACD periods must be integers from 1 to 500, with fastPeriod smaller than slowPeriod.");
    }
  }
  if (id === "bollinger" && (!Number.isFinite(parameters.standardDeviations) || (parameters.standardDeviations ?? -1) < 0)) {
    throw new RangeError("Bollinger standard-deviation multiplier must be a non-negative number.");
  }
  return parameters;
}

export class IndicatorRegistry {
  getAll(): readonly IndicatorDefinition[] {
    return definitions;
  }

  get(id: IndicatorId): IndicatorDefinition | undefined {
    return definitions.find((definition) => definition.id === id);
  }

  calculate(id: IndicatorId, values: readonly number[], input?: number | IndicatorParameters, context: IndicatorContext = {}): IndicatorOutput {
    const definition = this.get(id);
    if (!definition) throw new RangeError(`Unknown indicator: ${id}`);
    const parameters = resolveParameters(id, input);

    switch (id) {
      case "sma": return calculateSma({ values }, { period: parameters.period });
      case "ema": return calculateEma({ values }, { period: parameters.period });
      case "rsi": return calculateRsi({ values }, { period: parameters.period });
      case "macd": {
        const result = calculateMacd(values, parameters.fastPeriod, parameters.slowPeriod, parameters.signalPeriod);
        return { values: result.macd, series: { signal: result.signal, histogram: result.histogram } };
      }
      case "atr": {
        if (!context.highs || !context.lows) throw new TypeError("ATR requires high and low candle series in the indicator context.");
        return { values: calculateAtr({ highs: context.highs, lows: context.lows, closes: values }, parameters.period) };
      }
      case "bollinger": {
        const result = calculateBollingerBands(values, parameters.period, parameters.standardDeviations);
        return { values: result.middle, series: { upper: result.upper, lower: result.lower } };
      }
      case "volumeSma": {
        const volumes = context.volumes ?? values;
        return { values: calculateVolumeSma(volumes, parameters.period) };
      }
      case "stochRsi": { const r = calculateStochasticRsi(values, parameters.rsiPeriod ?? 14, parameters.stochasticPeriod ?? 14, parameters.smoothK ?? 3, parameters.smoothD ?? 3); return { values: r.k, series: { "%D": r.d } }; }
      case "adx": { if (!context.highs || !context.lows) throw new TypeError("ADX requires high and low candle series."); const r = calculateAdx({ highs: context.highs, lows: context.lows, closes: values }, parameters.period); return { values: r.adx, series: { "+DI": r.plusDi, "-DI": r.minusDi } }; }
      case "vwap": { if (!context.highs || !context.lows || !context.volumes) throw new TypeError("VWAP requires high, low and volume series."); return { values: calculateVwap({ highs: context.highs, lows: context.lows, closes: values }, context.volumes) }; }
      case "obv": return { values: calculateObv(values, context.volumes ?? []) };
      case "stochastic": { if (!context.highs || !context.lows) throw new TypeError("Stochastic requires high and low candle series."); const r = calculateStochastic({ highs: context.highs, lows: context.lows, closes: values }, parameters.period, parameters.fastPeriod ?? 3, parameters.signalPeriod ?? 3); return { values: r.k, series: { "%D": r.d } }; }
      case "mfi": { if (!context.highs || !context.lows || !context.volumes) throw new TypeError("MFI requires high, low and volume series."); return { values: calculateMfi({ highs: context.highs, lows: context.lows, closes: values }, context.volumes, parameters.period) }; }
      case "roc": return { values: calculateRoc(values, parameters.period) };
    }
  }
}

export const indicatorRegistry = new IndicatorRegistry();
