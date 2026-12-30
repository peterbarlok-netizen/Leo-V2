# Indicator engine

Framework-independent indicator definitions, calculations and registry.

## Initial supported indicators

- SMA: simple moving average, seeded by the first full period.
- EMA: exponential moving average, seeded by the first-period SMA.
- RSI: Wilder RSI, seeded from the first period of price changes.

All outputs are aligned to the input array. Warm-up positions are `null`; no values are fabricated before enough source data exists. Calculations reject non-finite input and invalid periods.

The registry currently accepts a numeric source series. Mapping candles to a selected price source (close, HLCC4, etc.) belongs to the market/strategy evaluation layer, not to the indicator formula itself.

## Extension

Add a typed definition and pure calculator, register both in `registry.ts`, and add unit tests. Do not import UI, exchange, storage or chart libraries here.
