export type IndicatorId = "sma" | "ema" | "rsi" | "macd" | "atr" | "bollinger" | "volumeSma" | "stochRsi" | "adx" | "vwap" | "obv" | "stochastic" | "mfi" | "roc";

export interface IndicatorParameters {
  /** Main period for single-period indicators and Bollinger basis. */
  readonly period: number;
  /** MACD fast EMA period. */
  readonly fastPeriod?: number;
  /** MACD slow EMA period. */
  readonly slowPeriod?: number;
  /** MACD signal EMA period. */
  readonly signalPeriod?: number;
  /** Bollinger standard-deviation multiplier. */
  readonly standardDeviations?: number;
  readonly rsiPeriod?: number;
  readonly stochasticPeriod?: number;
  readonly smoothK?: number;
  readonly smoothD?: number;
  readonly overbought?: number;
  readonly oversold?: number;
}

export interface IndicatorDefinition {
  readonly id: IndicatorId;
  readonly name: string;
  readonly description: string;
  readonly defaultParameters: IndicatorParameters;
  readonly minPeriod: number;
  readonly maxPeriod: number;
}

export interface IndicatorRequest {
  readonly id: IndicatorId;
  readonly parameters: IndicatorParameters;
}

export interface IndicatorInput {
  readonly values: readonly number[];
}

export interface IndicatorOutput {
  /** Primary output is aligned with input. Warm-up positions are null. */
  readonly values: readonly (number | null)[];
  /** Additional named output lines for multi-line indicators. */
  readonly series?: Readonly<Record<string, readonly (number | null)[]>>;
}

export type IndicatorCalculator = (
  input: IndicatorInput,
  parameters: IndicatorParameters
) => IndicatorOutput;
