import { useMemo, useState } from "react";
import { indicatorRegistry } from "../../core/indicators/registry";
import type { IndicatorId } from "../../core/indicators/types";

type PriceSource = "close" | "hlcc4";

const demoCandles = Array.from({ length: 48 }, (_, index) => {
  const close = 100 + index * 0.72 + Math.sin(index * 0.58) * 4 + Math.cos(index * 0.19) * 2;
  const open = close - Math.sin(index * 0.83) * 1.8;
  const high = Math.max(open, close) + 1.1 + (index % 3) * 0.25;
  const low = Math.min(open, close) - 0.9 - (index % 4) * 0.2;
  return { time: index + 1, open, high, low, close };
});

const indicatorLabels: Record<IndicatorId, string> = {
  sma: "SMA · Simple Moving Average",
  ema: "EMA · Exponential Moving Average",
  rsi: "RSI · Relative Strength Index"
};

export function IndicatorLab() {
  const [indicator, setIndicator] = useState<IndicatorId>("rsi");
  const [period, setPeriod] = useState(14);
  const [source, setSource] = useState<PriceSource>("close");

  const definition = indicatorRegistry.get(indicator);
  const result = useMemo(() => {
    const values = demoCandles.map((candle) =>
      source === "close" ? candle.close : (candle.high + candle.low + candle.close * 2) / 4
    );
    return indicatorRegistry.calculate(indicator, values, period).values;
  }, [indicator, period, source]);

  const latest = result[result.length - 1];
  const rows = demoCandles.slice(-12).map((candle, index) => {
    const absoluteIndex = demoCandles.length - 12 + index;
    return { candle, value: result[absoluteIndex], index: absoluteIndex + 1 };
  });

  return (
    <section className="panel indicator-lab">
      <p className="eyebrow">LEO V2 · CORE TEST WORKBENCH</p>
      <h2>Indikator-Labor</h2>
      <p className="muted">Hier kannst du die bereits implementierten Indikatoren mit einem reproduzierbaren Demo-Kursdatensatz testen. Die Berechnung läuft direkt über die zentrale Core-Engine.</p>
      <div className="indicator-controls">
        <label>Indikator
          <select value={indicator} onChange={(event) => {
            const next = event.target.value as IndicatorId;
            setIndicator(next);
            setPeriod(indicatorRegistry.get(next)?.defaultParameters.period ?? 14);
          }}>
            {indicatorRegistry.getAll().map((item) => <option key={item.id} value={item.id}>{indicatorLabels[item.id]}</option>)}
          </select>
        </label>
        <label>Periode
          <input type="number" min={definition?.minPeriod ?? 1} max={definition?.maxPeriod ?? 500} value={period}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (Number.isFinite(next)) setPeriod(Math.min(definition?.maxPeriod ?? 500, Math.max(definition?.minPeriod ?? 1, Math.floor(next))));
            }} />
        </label>
        <label>Kursquelle
          <select value={source} onChange={(event) => setSource(event.target.value as PriceSource)}>
            <option value="close">Close</option>
            <option value="hlcc4">HLCC4 · (H+L+C+C)/4</option>
          </select>
        </label>
      </div>
      <div className="indicator-result">
        <div><span className="muted">Aktueller {indicator.toUpperCase()}-Wert</span><strong>{latest === null ? "Noch nicht verfügbar" : latest.toFixed(4)}</strong></div>
        <div><span className="muted">Demo-Kerzen</span><strong>{demoCandles.length}</strong></div>
        <div><span className="muted">Aufwärmphase</span><strong>{result.filter((value) => value === null).length} Kerzen</strong></div>
      </div>
      <p className="muted indicator-description">{definition?.description}</p>
      <div className="table-wrap">
        <table className="indicator-table">
          <thead><tr><th>Kerze</th><th>Close</th><th>{indicator.toUpperCase()} ({period})</th></tr></thead>
          <tbody>{rows.map(({ candle, value, index }) => <tr key={candle.time}>
            <td>{index}</td><td>{candle.close.toFixed(3)}</td><td>{value === null ? "—" : value.toFixed(4)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="indicator-note">Hinweis: Dies sind synthetische Testdaten, keine Live-Marktdaten und keine Handelssignale.</p>
    </section>
  );
}
