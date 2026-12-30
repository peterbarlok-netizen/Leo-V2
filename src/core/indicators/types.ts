export type IndicatorId = "sma" | "ema" | "rsi" | "macd" | "atr" | "bollinger" | "volumeSma";

export interface IndicatorParameters {
  period: number;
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
  /** Output is index-aligned with the input. null means not enough data yet. */
  readonly values: readonly (number | null)[];
}

export type IndicatorCalculator = (
  input: IndicatorInput,
  parameters: IndicatorParameters
) => IndicatorOutput;
