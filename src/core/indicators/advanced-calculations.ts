import { calculateEma, calculateSma } from "./calculations";

export interface MacdOutput {
  readonly macd: readonly (number | null)[];
  readonly signal: readonly (number | null)[];
  readonly histogram: readonly (number | null)[];
}

export interface BollingerOutput {
  readonly upper: readonly (number | null)[];
  readonly middle: readonly (number | null)[];
  readonly lower: readonly (number | null)[];
}

export interface OhlcInput {
  readonly highs: readonly number[];
  readonly lows: readonly number[];
  readonly closes: readonly number[];
}

function validateSeries(values: readonly number[], label: string): void {
  if (values.some((value) => !Number.isFinite(value))) {
    throw new TypeError(`${label} values must all be finite numbers.`);
  }
}

function validateAligned(input: OhlcInput): void {
  const length = input.closes.length;
  if (input.highs.length !== length || input.lows.length !== length) {
    throw new RangeError("OHLC series must have matching lengths.");
  }
  validateSeries(input.highs, "High");
  validateSeries(input.lows, "Low");
  validateSeries(input.closes, "Close");
  for (let index = 0; index < length; index += 1) {
    if (input.highs[index] < input.lows[index]) {
      throw new RangeError("A candle high cannot be below its low.");
    }
  }
}

export function calculateMacd(
  values: readonly number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MacdOutput {
  if (fastPeriod < 1 || slowPeriod < 2 || signalPeriod < 1 ||
      !Number.isInteger(fastPeriod) || !Number.isInteger(slowPeriod) || !Number.isInteger(signalPeriod) ||
      fastPeriod >= slowPeriod) {
    throw new RangeError("MACD requires positive integer periods and fastPeriod smaller than slowPeriod.");
  }
  validateSeries(values, "MACD input");
  const fast = calculateEma({ values }, { period: fastPeriod }).values;
  const slow = calculateEma({ values }, { period: slowPeriod }).values;
  const macd: (number | null)[] = values.map((_, index) =>
    fast[index] === null || slow[index] === null ? null : fast[index]! - slow[index]!
  );
  const validMacd = macd.filter((value): value is number => value !== null);
  const signalTail = calculateEma({ values: validMacd }, { period: signalPeriod }).values;
  const signal: (number | null)[] = Array(values.length).fill(null);
  let tailIndex = 0;
  for (let index = 0; index < macd.length; index += 1) {
    if (macd[index] !== null) signal[index] = signalTail[tailIndex++];
  }
  const histogram = macd.map((value, index) =>
    value === null || signal[index] === null ? null : value - signal[index]!
  );
  return { macd, signal, histogram };
}

export function calculateAtr(input: OhlcInput, period = 14): readonly (number | null)[] {
  if (!Number.isInteger(period) || period < 1) throw new RangeError("ATR period must be a positive integer.");
  validateAligned(input);
  const trueRanges = input.closes.map((close, index) => {
    if (index === 0) return input.highs[index] - input.lows[index];
    const previousClose = input.closes[index - 1];
    return Math.max(
      input.highs[index] - input.lows[index],
      Math.abs(input.highs[index] - previousClose),
      Math.abs(input.lows[index] - previousClose)
    );
  });
  const output: (number | null)[] = Array(input.closes.length).fill(null);
  if (trueRanges.length < period) return output;
  let atr = trueRanges.slice(0, period).reduce((sum, value) => sum + value, 0) / period;
  output[period - 1] = atr;
  for (let index = period; index < trueRanges.length; index += 1) {
    atr = (atr * (period - 1) + trueRanges[index]) / period;
    output[index] = atr;
  }
  return output;
}

export function calculateBollingerBands(
  values: readonly number[],
  period = 20,
  standardDeviations = 2
): BollingerOutput {
  if (!Number.isInteger(period) || period < 1 || !Number.isFinite(standardDeviations) || standardDeviations < 0) {
    throw new RangeError("Bollinger period must be a positive integer and deviation multiplier non-negative.");
  }
  validateSeries(values, "Bollinger input");
  const middle = calculateSma({ values }, { period }).values;
  const upper: (number | null)[] = Array(values.length).fill(null);
  const lower: (number | null)[] = Array(values.length).fill(null);
  for (let index = period - 1; index < values.length; index += 1) {
    const mean = middle[index]!;
    const start = index - period + 1;
    const variance = values.slice(start, index + 1).reduce((sum, value) => sum + (value - mean) ** 2, 0) / period;
    const deviation = Math.sqrt(variance) * standardDeviations;
    upper[index] = mean + deviation;
    lower[index] = mean - deviation;
  }
  return { upper, middle, lower };
}

export function calculateVolumeSma(volumes: readonly number[], period = 20): readonly (number | null)[] {
  validateSeries(volumes, "Volume");
  if (volumes.some((value) => value < 0)) throw new RangeError("Volume values cannot be negative.");
  return calculateSma({ values: volumes }, { period }).values;
}
