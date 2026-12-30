import type { IndicatorCalculator } from "./types";

function validatePeriod(period: number, length: number): void {
  if (!Number.isInteger(period) || period < 1) {
    throw new RangeError("Indicator period must be a positive integer.");
  }
  if (length > 0 && period > length) {
    // A period longer than the input is valid and produces only null values.
    return;
  }
}

function validateValues(values: readonly number[]): void {
  if (values.some((value) => !Number.isFinite(value))) {
    throw new TypeError("Indicator input values must all be finite numbers.");
  }
}

export const calculateSma: IndicatorCalculator = ({ values }, { period }) => {
  validatePeriod(period, values.length);
  validateValues(values);
  const output: (number | null)[] = Array(values.length).fill(null);
  let sum = 0;
  for (let index = 0; index < values.length; index += 1) {
    sum += values[index];
    if (index >= period) sum -= values[index - period];
    if (index >= period - 1) output[index] = sum / period;
  }
  return { values: output };
};

export const calculateEma: IndicatorCalculator = ({ values }, { period }) => {
  validatePeriod(period, values.length);
  validateValues(values);
  const output: (number | null)[] = Array(values.length).fill(null);
  if (values.length < period) return { values: output };

  const multiplier = 2 / (period + 1);
  let ema = values.slice(0, period).reduce((sum, value) => sum + value, 0) / period;
  output[period - 1] = ema;

  for (let index = period; index < values.length; index += 1) {
    ema = (values[index] - ema) * multiplier + ema;
    output[index] = ema;
  }
  return { values: output };
};

export const calculateRsi: IndicatorCalculator = ({ values }, { period }) => {
  validatePeriod(period, values.length);
  validateValues(values);
  const output: (number | null)[] = Array(values.length).fill(null);
  if (values.length <= period) return { values: output };

  let averageGain = 0;
  let averageLoss = 0;
  for (let index = 1; index <= period; index += 1) {
    const change = values[index] - values[index - 1];
    if (change > 0) averageGain += change;
    else averageLoss -= change;
  }
  averageGain /= period;
  averageLoss /= period;

  const toRsi = (gain: number, loss: number): number => {
    if (loss === 0) return gain === 0 ? 50 : 100;
    if (gain === 0) return 0;
    return 100 - 100 / (1 + gain / loss);
  };

  output[period] = toRsi(averageGain, averageLoss);
  for (let index = period + 1; index < values.length; index += 1) {
    const change = values[index] - values[index - 1];
    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);
    averageGain = (averageGain * (period - 1) + gain) / period;
    averageLoss = (averageLoss * (period - 1) + loss) / period;
    output[index] = toRsi(averageGain, averageLoss);
  }
  return { values: output };
};
