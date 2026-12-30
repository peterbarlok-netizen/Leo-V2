import { useEffect, useMemo, useRef, useState } from "react";
import { CandlestickSeries, LineSeries, createChart, type Time } from "lightweight-charts";
import { indicatorRegistry } from "../../core/indicators/registry";
import type { IndicatorId, IndicatorParameters } from "../../core/indicators/types";

type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };
type Interval = "15m" | "1h" | "4h" | "1d";
type Market = "SOLUSDT" | "BTCUSDT" | "ETHUSDT";
const labels: Record<IndicatorId, string> = {
  sma: "SMA", ema: "EMA", rsi: "RSI", macd: "MACD", atr: "ATR", bollinger: "Bollinger Bands",
  volumeSma: "Volumen-SMA", stochRsi: "Stochastic RSI", adx: "ADX / DMI", vwap: "VWAP",
  obv: "OBV", stochastic: "Stochastic", mfi: "MFI", roc: "ROC"
};
const defaults: Record<IndicatorId, IndicatorParameters> = {
  sma: { period: 20 }, ema: { period: 20 }, rsi: { period: 14 }, macd: { period: 26, fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 },
  atr: { period: 14 }, bollinger: { period: 20, standardDeviations: 2 }, volumeSma: { period: 20 },
  stochRsi: { period: 14, rsiPeriod: 14, stochasticPeriod: 14, smoothK: 3, smoothD: 3 },
  adx: { period: 14 }, vwap: { period: 1 }, obv: { period: 1 },
  stochastic: { period: 14, fastPeriod: 3, signalPeriod: 3 }, mfi: { period: 14 }, roc: { period: 12 }
};
const colors = ["#e6ad45", "#48b7e8", "#c18af2", "#65c995"];

export function IndicatorLab() {
  const [market, setMarket] = useState<Market>("SOLUSDT");
  const [interval, setInterval] = useState<Interval>("1h");
  const [candles, setCandles] = useState<Candle[]>([]);
  const [indicator, setIndicator] = useState<IndicatorId>("stochRsi");
  const [parameters, setParameters] = useState<IndicatorParameters>(defaults.stochRsi);\n  const [drafts, setDrafts] = useState<Partial<Record<keyof IndicatorParameters, string>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const priceHost = useRef<HTMLDivElement>(null);
  const oscillatorHost = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    fetch(`https://api.binance.com/api/v3/klines?symbol=${market}&interval=${interval}&limit=180`)
      .then((response) => { if (!response.ok) throw new Error(`Binance antwortet mit HTTP ${response.status}`); return response.json(); })
      .then((rows: unknown[]) => {
        if (!Array.isArray(rows)) throw new Error("Unerwartetes Datenformat von Binance.");
        const parsed = rows.map((row) => {
          const values = row as (string | number)[];
          return { time: Math.floor(Number(values[0]) / 1000), open: Number(values[1]), high: Number(values[2]), low: Number(values[3]), close: Number(values[4]), volume: Number(values[5]) };
        });
        if (active) setCandles(parsed);
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Marktdaten konnten nicht geladen werden."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [market, interval]);

  const output = useMemo(() => {
    if (!candles.length) return null;
    const closes = candles.map((c) => c.close);
    return indicatorRegistry.calculate(indicator, closes, parameters, {
      highs: candles.map((c) => c.high), lows: candles.map((c) => c.low), volumes: candles.map((c) => c.volume)
    });
  }, [candles, indicator, parameters]);

  useEffect(() => {
    if (!priceHost.current || !candles.length || !output) return;
    const chart = createChart(priceHost.current, {
      width: priceHost.current.clientWidth, height: 330,
      layout: { background: { color: "#111923" }, textColor: "#aab7c5", attributionLogo: false },
      grid: { vertLines: { color: "#202c38" }, horzLines: { color: "#202c38" } },
      rightPriceScale: { borderColor: "#334150" }, timeScale: { borderColor: "#334150", timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { color: "#78899a" }, horzLine: { color: "#78899a" } }
    });
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22b889", downColor: "#e35d68", borderUpColor: "#22b889", borderDownColor: "#e35d68",
      wickUpColor: "#22b889", wickDownColor: "#e35d68"
    });
    candleSeries.setData(candles.map((c) => ({ time: c.time as Time, open: c.open, high: c.high, low: c.low, close: c.close })));
    const addLine = (values: readonly (number | null)[], color: string, title: string) => {
      const series = chart.addSeries(LineSeries, { color, lineWidth: 2, title, priceLineVisible: false, lastValueVisible: true });
      series.setData(values.flatMap((v, i) => v === null ? [] : [{ time: candles[i].time as Time, value: v }]));
    };
    if (indicator === "sma" || indicator === "ema" || indicator === "bollinger" || indicator === "vwap") {
      addLine(output.values, colors[0], labels[indicator]);
      Object.entries(output.series ?? {}).forEach(([name, values], i) => addLine(values, colors[(i + 1) % colors.length], name));
    }
    const resize = () => chart.applyOptions({ width: priceHost.current?.clientWidth ?? 600 });
    const observer = new ResizeObserver(resize); observer.observe(priceHost.current);
    chart.timeScale().fitContent();
    return () => { observer.disconnect(); chart.remove(); };
  }, [candles, indicator, output]);

  useEffect(() => {
    if (!oscillatorHost.current || !candles.length || !output) return;
    const chart = createChart(oscillatorHost.current, {
      width: oscillatorHost.current.clientWidth, height: 190,
      layout: { background: { color: "#111923" }, textColor: "#aab7c5", attributionLogo: false },
      grid: { vertLines: { color: "#202c38" }, horzLines: { color: "#202c38" } },
      rightPriceScale: { borderColor: "#334150" }, timeScale: { borderColor: "#334150", timeVisible: true, secondsVisible: false }
    });
    const lines = [{ name: labels[indicator], values: output.values }, ...Object.entries(output.series ?? {}).map(([name, values]) => ({ name, values }))];
    lines.forEach((line, index) => {
      const series = chart.addSeries(LineSeries, { color: colors[index % colors.length], lineWidth: 2, title: line.name, priceLineVisible: false });
      series.setData(line.values.flatMap((v, i) => v === null ? [] : [{ time: candles[i].time as Time, value: v }]));
    });
    if (indicator === "rsi" || indicator === "stochRsi" || indicator === "stochastic" || indicator === "mfi") {
      [20, 80].forEach((value) => { const line = chart.addSeries(LineSeries, { color: "#657587", lineStyle: 2, lineWidth: 1, priceLineVisible: false, lastValueVisible: false }); line.setData(candles.map(c => ({ time: c.time as Time, value }))); });
    }
    const resize = () => chart.applyOptions({ width: oscillatorHost.current?.clientWidth ?? 600 });
    const observer = new ResizeObserver(resize); observer.observe(oscillatorHost.current);
    chart.timeScale().fitContent();
    return () => { observer.disconnect(); chart.remove(); };
  }, [candles, indicator, output]);

  const latest = output?.values[output.values.length - 1] ?? null;
  const setParam = (key: keyof IndicatorParameters, value: string) => {
    const n = Number(value); if (!Number.isFinite(n)) return;
    setParameters((old) => ({ ...old, [key]: key === "standardDeviations" ? Math.max(0, Math.min(5, n)) : Math.max(1, Math.min(500, Math.floor(n))) }));
  };
  const numericControl = (key: keyof IndicatorParameters, label: string, min = 1, max = 500, step = 1) => (
    <label className="lab-field">{label}<input type="number" min={min} max={max} step={step}
      value={drafts[key] ?? String(parameters[key] ?? 0)}
      onChange={(e) => setDrafts((old) => ({ ...old, [key]: e.target.value }))}
      onBlur={() => {
        const draft = drafts[key];
        if (draft === undefined) return;
        if (draft.trim() !== "") setParam(key, draft);
        setDrafts((old) => { const next = { ...old }; delete next[key]; return next; });
      }} /></label>
  );
  const needsChartOverlay = ["sma", "ema", "bollinger", "vwap"].includes(indicator);

  return <section className="panel indicator-lab">
    <p className="eyebrow">LEO V2 · MARKTANALYSE</p>
    <h2>Indikator-Labor</h2>
    <p className="muted">Echte Binance-Kerzen statt künstlicher Testwerte. Wähle Markt, Zeitintervall und Indikator und beobachte die Linien direkt im Chart.</p>
    <div className="lab-toolbar">
      <label className="lab-field">Markt<select value={market} onChange={(e) => setMarket(e.target.value as Market)}><option value="SOLUSDT">SOL / USDT</option><option value="BTCUSDT">BTC / USDT</option><option value="ETHUSDT">ETH / USDT</option></select></label>
      <label className="lab-field">Zeitraum<select value={interval} onChange={(e) => setInterval(e.target.value as Interval)}><option value="15m">15 Minuten</option><option value="1h">1 Stunde</option><option value="4h">4 Stunden</option><option value="1d">1 Tag</option></select></label>
      <label className="lab-field">Indikator<select value={indicator} onChange={(e) => { const id = e.target.value as IndicatorId; setIndicator(id); setParameters(defaults[id]); setDrafts({}); }}>{Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      {indicator === "macd" ? <>{numericControl("fastPeriod", "Schnelle EMA")}{numericControl("slowPeriod", "Langsame EMA", 2)}{numericControl("signalPeriod", "Signal-EMA")}</> :
        indicator === "stochRsi" ? <>{numericControl("rsiPeriod", "RSI-Periode", 2)}{numericControl("stochasticPeriod", "Stochastic-Periode")}{numericControl("smoothK", "%K-Glättung")}{numericControl("smoothD", "%D-Glättung")}</> :
        indicator === "stochastic" ? <>{numericControl("period", "Stochastic-Periode")}{numericControl("fastPeriod", "%K-Glättung")}{numericControl("signalPeriod", "%D-Glättung")}</> :
        <>{numericControl("period", "Periode")}{indicator === "bollinger" && numericControl("standardDeviations", "Standardabweichung", 0, 5, 0.1)}</>}
    </div>
    <div className="lab-market-state">{loading ? "Lade echte Marktdaten von Binance …" : error ? error : `${candles.length} echte Kerzen · ${market.replace("USDT", " / USDT")} · ${interval}`}</div>
    {error ? <div className="lab-error">Marktdaten konnten nicht geladen werden. Bitte Verbindung prüfen oder später erneut versuchen.</div> : <>
      <div className="lab-chart-card"><div className="lab-chart-heading"><strong>{market.replace("USDT", " / USDT")}</strong><span>Kerzenchart {needsChartOverlay ? "· Indikator im Kurschart" : ""}</span></div><div className="lab-chart" ref={priceHost}/></div>
      <div className="lab-chart-card"><div className="lab-chart-heading"><strong>{labels[indicator]}</strong><span>{latest === null ? "Wert wird berechnet" : `Aktueller Wert: ${latest.toFixed(4)}`}</span></div><div className="lab-oscillator" ref={oscillatorHost}/></div>
      <p className="lab-footnote">Marktdaten: Binance Spot · Die letzte Kerze kann noch laufen. Die Charts dienen der Analyse und erzeugen keine Handelssignale.</p>
    </>}
  </section>;
}
