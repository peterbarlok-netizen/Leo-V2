import { calculateEma, calculateRsi, calculateSma } from "./calculations";
import type { IndicatorCalculator, IndicatorDefinition, IndicatorId } from "./types";

const definitions: readonly IndicatorDefinition[] = [
  { id: "sma", name: "Simple Moving Average", description: "Arithmetic moving average.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "ema", name: "Exponential Moving Average", description: "Moving average with greater weight on recent values.", defaultParameters: { period: 14 }, minPeriod: 1, maxPeriod: 500 },
  { id: "rsi", name: "Relative Strength Index", description: "Wilder RSI oscillator on a 0–100 scale.", defaultParameters: { period: 14 }, minPeriod: 2, maxPeriod: 500 }
];

const calculators: Readonly<Record<IndicatorId, IndicatorCalculator>> = {
  sma: calculateSma,
  ema: calculateEma,
  rsi: calculateRsi
};

export class IndicatorRegistry {
  getAll(): readonly IndicatorDefinition[] {
    return definitions;
  }

  get(id: IndicatorId): IndicatorDefinition | undefined {
    return definitions.find((definition) => definition.id === id);
  }

  calculate(id: IndicatorId, values: readonly number[], period?: number) {
    const definition = this.get(id);
    if (!definition) throw new RangeError(`Unknown indicator: ${id}`);
    const selectedPeriod = period ?? definition.defaultParameters.period;
    if (!Number.isInteger(selectedPeriod) || selectedPeriod < definition.minPeriod || selectedPeriod > definition.maxPeriod) {
      throw new RangeError(`Period for ${id} must be between ${definition.minPeriod} and ${definition.maxPeriod}.`);
    }
    return calculators[id]({ values }, { period: selectedPeriod });
  }
}

export const indicatorRegistry = new IndicatorRegistry();
