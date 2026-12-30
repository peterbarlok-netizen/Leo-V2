import { useMemo, useState } from "react";
import { indicatorRegistry } from "../../core/indicators/registry";
import type { IndicatorId, IndicatorParameters } from "../../core/indicators/types";

type PriceSource = "close" | "hlcc4";

const demoCandles = Array.from({ length: 100 }, (_, index) => {
  const close = 100 + index * 0.42 + Math.sin(index * 0.58) * 4 + Math.cos(index * 0.19) * 2;
  const open = close - Math.sin(index * 0.83) * 1.8;
  const high = Math.max(open, close) + 1.1 + (index % 3) * 0.25;
  const low = Math.min(open, close) - 0.9 - (index % 4) * 0.2;
  const volume = 850 + index * 13 + Math.abs(Math.sin(index * 0.41)) * 520;
  return { time: index + 1, open, high, low, close, volume };
});

const indicatorLabels: Record<IndicatorId, string> = {
  sma: "SMA · Simple Moving Average",
  ema: "EMA · Exponential Moving Average",
  rsi: "RSI · Relative Strength Index",
  macd: "MACD · Moving Average Convergence Divergence",
  atr: "ATR · Average True Range",
  bollinger: "Bollinger Bands",
  volumeSma: "Volumen-SMA",
  stochRsi: "Stochastic RSI", adx: "ADX / DMI", vwap: "VWAP", obv: "OBV", stochastic: "Stochastic", mfi: "MFI", roc: "ROC"
};

export function IndicatorLab() {
  const [indicator, setIndicator] = useState<IndicatorId>("rsi");
  const [parameters, setParameters] = useState<IndicatorParameters>({ period: 14, fastPeriod: 12, slowPeriod: 26, signalPeriod: 9, standardDeviations: 2, rsiPeriod: 14, stochasticPeriod: 14, smoothK: 3, smoothD: 3, overbought: 80, oversold: 20 });
  const [source, setSource] = useState<PriceSource>("close");
  const [numberDrafts, setNumberDrafts] = useState<Partial<Record<keyof IndicatorParameters, string>>>({});

  const definition = indicatorRegistry.get(indicator)!;
  const effectiveSource: PriceSource = indicator === "atr" || indicator === "volumeSma" ? "close" : source;
  const setNumber = (key: keyof IndicatorParameters, rawValue: string) => {
    const next = Number(rawValue);
    if (!Number.isFinite(next)) return;
    setParameters((current) => {
      if (key === "standardDeviations") return { ...current, standardDeviations: Math.max(0, Math.min(5, next)) };
      const minimum = key === "period" ? definition.minPeriod : 1;
      const value = Math.max(minimum, Math.min(500, Math.floor(next)));
      if (key === "fastPeriod") return { ...current, fastPeriod: Math.min(value, (current.slowPeriod ?? 26) - 1) };
      if (key === "slowPeriod") return { ...current, slowPeriod: Math.max(value, (current.fastPeriod ?? 12) + 1) };
      return { ...current, [key]: value };
    });
  };

  const result = useMemo(() => {
    const values = demoCandles.map((candle) => {
      if (indicator === "volumeSma") return candle.volume;
      return effectiveSource === "hlcc4" ? (candle.high + candle.low + candle.close * 2) / 4 : candle.close;
    });
    return indicatorRegistry.calculate(indicator, values, parameters, {
      highs: demoCandles.map((candle) => candle.high),
      lows: demoCandles.map((candle) => candle.low),
      volumes: demoCandles.map((candle) => candle.volume)
    });
  }, [indicator, parameters, effectiveSource]);

  const latest = result.values[result.values.length - 1];
  const seriesEntries = Object.entries(result.series ?? {});
  const rows = demoCandles.slice(-12).map((candle, index) => {
    const absoluteIndex = demoCandles.length - 12 + index;
    return { candle, value: result.values[absoluteIndex], extra: seriesEntries.map(([name, values]) => ({ name, value: values[absoluteIndex] })), index: absoluteIndex + 1 };
  });

  const periodControl = (key: keyof IndicatorParameters, label: string, value: number, min = 1, max = 500, step = 1) => (
    <label>{label}
      <input type="number" inputMode="decimal" min={min} max={max} step={step}
        value={numberDrafts[key] ?? String(value)}
        onChange={(event) => setNumberDrafts((current) => ({ ...current, [key]: event.target.value }))}
        onBlur={() => {
          const draft = numberDrafts[key];
          if (draft === undefined) return;
          if (draft.trim() !== "") setNumber(key, draft);
          setNumberDrafts((current) => { const next = { ...current }; delete next[key]; return next; });
        }} />
    </label>
  );

  return (
    <section className="panel indicator-lab">
      <p className="eyebrow">LEO V2 · CORE TEST WORKBENCH</p>
      <h2>Indikator-Labor</h2>
      <p className="muted">Konfiguriere Indikatoren und kontrolliere die Ergebnisse der zentralen Core-Engine mit reproduzierbaren Demo-Kerzen.</p>
      <div className="indicator-controls">
        <label>Indikator
          <select value={indicator} onChange={(event) => {
            const next = event.target.value as IndicatorId;
            const defaults = indicatorRegistry.get(next)!.defaultParameters;
            setIndicator(next);
            setParameters((current) => ({ ...current, ...defaults }));
          }}>
            {indicatorRegistry.getAll().map((item) => <option key={item.id} value={item.id}>{indicatorLabels[item.id]}</option>)}
          </select>
        </label>
        {indicator === "macd" ? <>
          {periodControl("fastPeriod", "Schnelle EMA", parameters.fastPeriod ?? 12, 1, 499)}
          {periodControl("slowPeriod", "Langsame EMA", parameters.slowPeriod ?? 26, 2)}
          {periodControl("signalPeriod", "Signal-EMA", parameters.signalPeriod ?? 9, 1)}
        </> : indicator === "stochRsi" ? <>
          {periodControl("rsiPeriod", "RSI-Periode", parameters.rsiPeriod ?? 14, 2)}
          {periodControl("stochasticPeriod", "Stochastic-Periode", parameters.stochasticPeriod ?? 14, 1)}
          {periodControl("smoothK", "%K-Glättung", parameters.smoothK ?? 3, 1)}
          {periodControl("smoothD", "%D-Glättung", parameters.smoothD ?? 3, 1)}
        </> : indicator === "stochastic" ? <>
          {periodControl("period", "Stochastic-Periode", parameters.period, 1)}
          {periodControl("fastPeriod", "%K-Glättung", parameters.fastPeriod ?? 3, 1)}
          {periodControl("signalPeriod", "%D-Glättung", parameters.signalPeriod ?? 3, 1)}
        </> : <>
          {periodControl("period", indicator === "bollinger" ? "Band-Periode" : "Periode", parameters.period, definition.minPeriod)}
          {indicator === "bollinger" && periodControl("standardDeviations", "Standardabweichungen", parameters.standardDeviations ?? 2, 0, 5, 0.1)}
        </>}
        <label>Kursquelle
          <select value={effectiveSource} disabled={indicator === "atr" || indicator === "volumeSma"} onChange={(event) => setSource(event.target.value as PriceSource)}>
            <option value="close">Close</option>
            <option value="hlcc4">HLCC4 · (H+L+C+C)/4</option>
          </select>
        </label>
      </div>
      <div className="indicator-result">
        <div><span className="muted">Aktueller {indicator.toUpperCase()}-Wert</span><strong>{latest === null ? "Noch nicht verfügbar" : latest.toFixed(4)}</strong></div>
        <div><span className="muted">Demo-Kerzen</span><strong>{demoCandles.length}</strong></div>
        <div><span className="muted">Aufwärmphase</span><strong>{result.values.filter((value) => value === null).length} Kerzen</strong></div>
      </div>
      <p className="muted indicator-description">{definition.description}</p>
      <div className="table-wrap">
        <table className="indicator-table">
          <thead><tr><th>Kerze</th><th>Close</th><th>{indicator.toUpperCase()}</th>{seriesEntries.map(([name]) => <th key={name}>{name}</th>)}</tr></thead>
          <tbody>{rows.map(({ candle, value, extra, index }) => <tr key={candle.time}>
            <td>{index}</td><td>{candle.close.toFixed(3)}</td><td>{value === null ? "—" : value.toFixed(4)}</td>
            {extra.map(({ name, value: extraValue }) => <td key={name}>{extraValue === null ? "—" : extraValue.toFixed(4)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <p className="indicator-note">Demo-Daten, keine Live-Marktdaten und keine Handelssignale. Multi-Linien-Indikatoren zeigen ihre Zusatzreihen in der Tabelle. VWAP wird über das gelieferte Datenfenster kumuliert; für Live-Anwendungen wird später ein Session-Reset ergänzt.</p>
    </section>
  );
}
