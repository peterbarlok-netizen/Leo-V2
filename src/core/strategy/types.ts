import type { IndicatorId, IndicatorParameters } from "../indicators/types";

export type StrategyConditionOperator = "and" | "or";
export type ComparisonOperator = "greaterThan" | "greaterThanOrEqual" | "lessThan" | "lessThanOrEqual" | "crossesAbove" | "crossesBelow" | "equals";

export interface IndicatorReference {
  readonly id: string;
  readonly indicator: IndicatorId;
  /** Legacy/common period field retained for compatibility with existing strategy drafts. */
  readonly period: number;
  /** Complete settings used by the shared indicator engine. When present, parameters.period is authoritative. */
  readonly parameters?: IndicatorParameters;
  readonly source: "open" | "high" | "low" | "close" | "hlcc4";
  readonly timeframe: string;
}

export interface IndicatorComparison {
  readonly kind: "comparison";
  readonly left: { readonly indicatorRefId: string };
  readonly operator: ComparisonOperator;
  readonly right: { readonly value: number } | { readonly indicatorRefId: string };
}

export interface ConditionGroup {
  readonly kind: "group";
  readonly operator: StrategyConditionOperator;
  readonly conditions: readonly StrategyCondition[];
}

export type StrategyCondition = IndicatorComparison | ConditionGroup;

export interface StrategyDefinition {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly version: number;
  readonly indicators: readonly IndicatorReference[];
  readonly entry: ConditionGroup;
  readonly exit: ConditionGroup;
  readonly createdAt: string;
  readonly updatedAt: string;
}
