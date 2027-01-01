import { useEffect, useMemo, useRef, useState } from "react";
import { CandlestickSeries, LineSeries, createChart, type Time } from "lightweight-charts";
import { indicatorRegistry } from "../../core/indicators/registry";
import type { IndicatorId, IndicatorParameters } from "../../core/indicators/types";

type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };
type Interval = "1m" | "5m" | "10m" | "15m" | "30m" | "45m" | "1h" | "2h" | "4h" | "1d" | "1w" | "1M";
type Market = "SOLUSDT" | "BTCUSDT" | "ETHUSDT";
const labels: Record<IndicatorId, string> = {
  sma: "SMA", ema: "EMA", rsi: "RSI", macd: "MACD", atr: "ATR", bollinger: "Bollinger Bands",
  volumeSma: "Volumen-SMA", stochRsi: "Stochastic RSI", adx: "ADX / DMI", vwap: "VWAP",
  obv: "OBV", stochastic: "Stochastic", mfi: "MFI", roc: "ROC"
};
const indicatorGuides: Record<IndicatorId, { intro: string; mechanics: string; interpretation: string; signals: string; parameters: string; limits: string }> = {"sma":{"intro":"Arithmetischer Durchschnitt der letzten n Kurswerte; jeder Wert hat dasselbe Gewicht.","mechanics":"Die letzten n Werte werden addiert und durch n geteilt. Mit jeder Kerze fällt der älteste Wert aus dem Fenster.","interpretation":"Steigende Linie bedeutet steigenden Durchschnitt. Kurs oberhalb der Linie liegt über seinem geglätteten Referenzniveau.","signals":"Kurskreuze oder Kreuze eines schnellen über einen langsamen SMA können Trendhinweise liefern; seitwärts entstehen Fehlsignale.","parameters":"Periode bestimmt die Anzahl Kerzen; Quelle wählt Open, High, Low, Close oder einen abgeleiteten Preis.","limits":"Nachlaufend; zeigt Trends, prognostiziert aber keine Wendepunkte."},"ema":{"intro":"Gleitender Durchschnitt mit höherer Gewichtung jüngerer Kurse; reagiert schneller als SMA.","mechanics":"EMA = Kurs × α + vorheriger EMA × (1−α), α = 2/(Periode+1).","interpretation":"Steigender EMA deutet auf steigenden geglätteten Kursverlauf; Abstand zum Kurs zeigt dessen Entfernung.","signals":"Kurs- oder EMA-Kreuze können Trendwechsel andeuten; schnelle und langsame EMAs werden kombiniert.","parameters":"Periode steuert Reaktion; Quelle definiert den Kurswert.","limits":"Nachlaufend; Seitwärtsphasen erzeugen häufige Fehlsignale."},"rsi":{"intro":"Momentum-Oszillator von 0 bis 100, der jüngste Gewinne mit Verlusten vergleicht.","mechanics":"Aus geglätteten Gewinnen und Verlusten wird RS gebildet; RSI = 100 − 100/(1+RS). Üblich ist Wilder-Glättung.","interpretation":"Über 70 oft überkauft, unter 30 überverkauft; 50 trennt positives und negatives Momentum.","signals":"Rückkehr aus Extremzonen, Mittellinienkreuze und Divergenzen können Momentumwechsel anzeigen.","parameters":"Periode bestimmt Berechnung; Schwellen legen Extremzonen fest; Glättung steuert Signallinie.","limits":"In starken Trends kann RSI lange extrem bleiben; Extremwerte sind keine automatischen Umkehrsignale."},"macd":{"intro":"Trendfolgender Momentumindikator, der zwei exponentielle Durchschnitte und ihren Abstand vergleicht.","mechanics":"MACD = schnelle EMA minus langsame EMA. Signallinie ist eine EMA des MACD; Histogramm zeigt den Abstand.","interpretation":"Positive Werte bedeuten schnelle EMA über langsamer EMA; Histogramm zeigt Annäherung oder Auseinanderlaufen.","signals":"Kreuzung über/unter Signallinie kann bullisch/bearish sein; Nulllinienkreuze können Trendwechsel bestätigen.","parameters":"Schnelle EMA, langsame EMA und Signal-EMA bestimmen Tempo und Glättung.","limits":"In Seitwärtsmärkten entstehen Fehlsignale; MACD reagiert nachlaufend."},"atr":{"intro":"Misst Volatilität beziehungsweise typische Schwankungsbreite, nicht die Kursrichtung.","mechanics":"True Range ist Maximum aus Hoch−Tief, |Hoch−vorheriger Schluss| und |Tief−vorheriger Schluss|; ATR glättet diese Werte.","interpretation":"Steigender ATR bedeutet stärkere, fallender ATR geringere Schwankungen.","signals":"Hilft Stop-Abstände und Positionsgrößen an Volatilität anzupassen; sagt keine Richtung voraus.","parameters":"Periode steuert Glättung; benötigt Hoch, Tief und vorherigen Schlusskurs.","limits":"Kein Richtungssignal und kein eigenständiger Kauf-/Verkaufsgrund."},"bollinger":{"intro":"Dynamischer Kurskanal aus gleitendem Durchschnitt und Standardabweichung.","mechanics":"Mittellinie meist SMA; äußere Bänder liegen um eine gewählte Anzahl Standardabweichungen darüber und darunter.","interpretation":"Breite Bänder bedeuten hohe, enge Bänder geringe Volatilität. Bandkontakt ist nicht automatisch Umkehr.","signals":"Ein Squeeze kann einer größeren Bewegung vorausgehen, legt deren Richtung aber nicht fest.","parameters":"Periode steuert Mittellinie; Standardabweichung den Bandabstand.","limits":"In starken Trends kann der Kurs lange am äußeren Band laufen."},"volumeSma":{"intro":"Glättet das gehandelte Volumen und zeigt ungewöhnlich hohe oder niedrige Aktivität.","mechanics":"Summe der letzten n Volumenwerte geteilt durch n.","interpretation":"Volumen oberhalb der Linie ist überdurchschnittlich; zusammen mit Kursbewegungen besonders aussagekräftig.","signals":"Ausbruch mit erhöhtem Volumen kann mehr Marktteilnahme bestätigen; allein kein Richtungssignal.","parameters":"Periode bestimmt Volumenfenster; Quelle sollte Volumen sein.","limits":"Volumen unterscheidet sich nach Handelsplatz und Datenanbieter."},"stochRsi":{"intro":"Stochastik-Formel auf RSI-Werte angewendet; reagiert empfindlicher als klassischer RSI.","mechanics":"RSI wird zwischen RSI-Tief und RSI-Hoch der Stochastic-Periode auf 0–100 normiert; %K und %D werden geglättet.","interpretation":"Über 80 oft überkauft, unter 20 überverkauft; Extremzonen werden häufig erreicht.","signals":"Kreuze von %K und %D sowie Bewegungen aus Extremzonen können Momentumwechsel anzeigen.","parameters":"RSI-Periode, Stochastic-Periode sowie %K- und %D-Glättung.","limits":"Sehr empfindlich; in volatilen Märkten viele kurzfristige Fehlsignale."},"adx":{"intro":"Misst Trendstärke, nicht Richtung. +DI und −DI ergänzen die Richtungsinformation.","mechanics":"Richtungsbewegungen aus Hochs/Tiefs werden mit True Range geglättet; ADX glättet den Directional Index.","interpretation":"ADX unter etwa 20 oft schwach, über 25 stärker; +DI über −DI deutet auf bullische Dominanz.","signals":"Steigender ADX zeigt zunehmende Trendstärke; DI-Kreuze können Richtungswechsel andeuten.","parameters":"Periode steuert Glättung der Richtungsbewegungen und des ADX.","limits":"ADX sagt nicht, ob der Trend steigt oder fällt; Schwellen sind Orientierungen."},"vwap":{"intro":"Volumengewichteter Durchschnittspreis und Referenz für das gehandelte Preisniveau.","mechanics":"Typischer Preis (Hoch+Tief+Schluss)/3 × Volumen; Summe geteilt durch kumuliertes Volumen.","interpretation":"Kurs oberhalb liegt über dem volumenwichteten Durchschnitt, darunter darunter.","signals":"Kreuze und Rücktests können eine Verschiebung der Marktbalance andeuten.","parameters":"Klassisch Hoch, Tief, Schluss und Volumen; Reset-Zeitpunkt ist wichtig.","limits":"Tages-VWAP und durchlaufender VWAP unterscheiden sich deutlich."},"obv":{"intro":"Verknüpft Volumen mit Richtung der Schlusskursänderung und betrachtet richtungsbezogene Akkumulation.","mechanics":"Bei höherem Schlusskurs Volumen addieren, bei tieferem subtrahieren, bei gleichem unverändert lassen.","interpretation":"Wichtiger als absoluter Wert ist die Richtung der OBV-Linie.","signals":"Bestätigt OBV einen Ausbruch, stärkt das die Aussage; Divergenzen können nachlassende Beteiligung anzeigen.","parameters":"Benötigt Volumen und Schlusskurse; klassisch keine Periodenlänge.","limits":"Volumenspitzen verzerren; Divergenzen können lange bestehen bleiben."},"stochastic":{"intro":"Vergleicht Schlusskurs mit Hoch-Tief-Spanne der letzten n Kerzen.","mechanics":"%K = (Schlusskurs−Periodentief)/(Periodenhoch−Periodentief) × 100; %K und %D werden geglättet.","interpretation":"Über 80 oft überkauft, unter 20 überverkauft; Trendkontext ist entscheidend.","signals":"Kreuze von %K und %D in Extremzonen können kurzfristige Momentumwechsel anzeigen.","parameters":"Periode definiert Spanne; %K- und %D-Glättung bestimmen Linienreaktion.","limits":"Kann in starken Trends lange extrem bleiben und häufig kreuzen."},"mfi":{"intro":"Volumenbasierter Momentum-Oszillator, ähnlich RSI, berücksichtigt zusätzlich Handelsvolumen.","mechanics":"Typischer Preis × Volumen ergibt Money Flow; positive und negative Flows werden getrennt summiert und auf 0–100 normiert.","interpretation":"Über 80 oft überkauft, unter 20 überverkauft; verbindet Preisbewegung und Aktivität.","signals":"Extremzonen, Mittellinienkreuze und Divergenzen können Momentumwechsel anzeigen.","parameters":"Periode bestimmt Fenster; benötigt Hoch, Tief, Schluss und Volumen.","limits":"Aussage hängt von Volumenqualität ab; Extremwerte können lange bestehen."},"roc":{"intro":"Misst prozentuale Veränderung gegenüber dem Wert vor n Kerzen und zeigt Momentum.","mechanics":"ROC = (aktueller Wert / Wert vor n Perioden − 1) × 100.","interpretation":"Nulllinie trennt positives und negatives Momentum; steigende Werte zeigen zunehmendes Momentum.","signals":"Nulllinienkreuze und Divergenzen können Momentumwechsel anzeigen.","parameters":"Periode bestimmt Vergleichsabstand; kurze Perioden reagieren schneller.","limits":"Einzelne starke Kerzen können ausschlagen; misst Veränderung, nicht Trendqualität."}};
const defaults: Record<IndicatorId, IndicatorParameters> = {
  sma: { period: 20 }, ema: { period: 20 }, rsi: { period: 14 }, macd: { period: 26, fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 },
  atr: { period: 14 }, bollinger: { period: 20, standardDeviations: 2 }, volumeSma: { period: 20 },
  stochRsi: { period: 14, rsiPeriod: 14, stochasticPeriod: 14, smoothK: 3, smoothD: 3 },
  adx: { period: 14 }, vwap: { period: 1 }, obv: { period: 1 },
  stochastic: { period: 14, fastPeriod: 3, signalPeriod: 3 }, mfi: { period: 14 }, roc: { period: 12 }
};
const colors = ["#e6ad45", "#48b7e8", "#c18af2", "#65c995"];
const SETTINGS_KEY = "leo-v2.indicator-lab.settings";
type PriceSource = "open" | "high" | "low" | "close" | "hl2" | "hlc3" | "ohlc4" | "hlcc4" | "volume";
type SettingsTab = "inputs" | "style" | "visibility";
type LineStyle = { color: string; width: 1 | 2 | 3 | 4 };
const sources: {value:PriceSource;label:string}[] = [
{value:"open",label:"Eröffnungspreis"},{value:"high",label:"Hoch"},{value:"low",label:"Tief"},{value:"close",label:"Schließungspreis"},{value:"volume",label:"Volumen"},{value:"hl2",label:"(H + L) / 2"},{value:"hlc3",label:"(H + L + C) / 3"},{value:"ohlc4",label:"(O + H + L + C) / 4"},{value:"hlcc4",label:"(H + L + C + C) / 4"}];
const intervalOptions: { value: Interval; label: string; source: string; factor: number }[] = [
  { value: "1m", label: "1 Minute", source: "1m", factor: 1 }, { value: "5m", label: "5 Minuten", source: "5m", factor: 1 }, { value: "10m", label: "10 Minuten", source: "5m", factor: 2 }, { value: "15m", label: "15 Minuten", source: "15m", factor: 1 }, { value: "30m", label: "30 Minuten", source: "30m", factor: 1 }, { value: "45m", label: "45 Minuten", source: "15m", factor: 3 }, { value: "1h", label: "1 Stunde", source: "1h", factor: 1 }, { value: "2h", label: "2 Stunden", source: "2h", factor: 1 }, { value: "4h", label: "4 Stunden", source: "4h", factor: 1 }, { value: "1d", label: "1 Tag", source: "1d", factor: 1 }, { value: "1w", label: "1 Woche", source: "1w", factor: 1 }, { value: "1M", label: "1 Monat", source: "1M", factor: 1 }
];
function smoothSeries(values: readonly (number | null)[], period: number, method: "SMA" | "EMA"): (number | null)[] {
  const valid = values.flatMap((value, index) => value === null ? [] : [{ value, index }]);
  const result: (number | null)[] = values.map(() => null);
  if (method === "SMA") {
    for (let i = period - 1; i < valid.length; i++) result[valid[i].index] = valid.slice(i-period+1,i+1).reduce((sum,item)=>sum+item.value,0)/period;
  } else if (valid.length >= period) {
    let ema = valid.slice(0,period).reduce((sum,item)=>sum+item.value,0)/period;
    result[valid[period-1].index] = ema;
    const alpha=2/(period+1);
    for(let i=period;i<valid.length;i++){ema=valid[i].value*alpha+ema*(1-alpha);result[valid[i].index]=ema;}
  }
  return result;
}
function aggregateCandles(rows: Candle[], factor: number, intervalMinutes: number): Candle[] {
  if (factor === 1) return rows;
  const buckets = new Map<number, Candle[]>();
  for (const candle of rows) { const bucket = Math.floor(candle.time / (intervalMinutes * 60)) * intervalMinutes * 60; const group = buckets.get(bucket) ?? []; group.push(candle); buckets.set(bucket, group); }
  return [...buckets.entries()].sort((a,b) => a[0]-b[0]).flatMap(([time,group]) => group.length !== factor ? [] : [{time,open:group[0].open,high:Math.max(...group.map(x=>x.high)),low:Math.min(...group.map(x=>x.low)),close:group[group.length-1].close,volume:group.reduce((sum,x)=>sum+x.volume,0)}]);
}

const isIndicatorId = (value: unknown): value is IndicatorId =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(defaults, value);

function loadLabSettings() {
  const fallback = { market: "SOLUSDT" as Market, interval: "1h" as Interval, indicator: "stochRsi" as IndicatorId, parameters: defaults.stochRsi, source: "close" as PriceSource, smoothMethod: "SMA" as const, smoothLength: 14, overbought: 70, oversold: 30, lineColor: "#e6ad45", lineWidth: 2, lineStyles: {}, showMain: true, showSecondary: true, visibleIntervals: intervalOptions.map(o=>o.value) };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw) as { market?: unknown; interval?: unknown; indicator?: unknown; parameters?: unknown; source?: unknown; smoothMethod?: unknown; smoothLength?: unknown; overbought?: unknown; oversold?: unknown; lineColor?: unknown; lineWidth?: unknown; lineStyles?: unknown; showMain?: unknown; showSecondary?: unknown; visibleIntervals?: unknown };
    const market = saved.market === "BTCUSDT" || saved.market === "ETHUSDT" || saved.market === "SOLUSDT" ? saved.market : fallback.market;
    const interval = (intervalOptions.some(option => option.value === saved.interval) ? saved.interval : fallback.interval) as Interval;
    const indicator = isIndicatorId(saved.indicator) ? saved.indicator : fallback.indicator;
    const rawParameters = saved.parameters && typeof saved.parameters === "object" ? saved.parameters as Record<string, unknown> : {};
    const parameters = { ...defaults[indicator] };
    for (const key of Object.keys(parameters) as (keyof IndicatorParameters)[]) {
      const value = rawParameters[key];
      if (typeof value === "number" && Number.isFinite(value)) parameters[key] = value;
    }
    return { market, interval, indicator, parameters, source: sources.some(s=>s.value===saved.source)?saved.source as PriceSource:"close", smoothMethod:saved.smoothMethod==="EMA"?"EMA" as const:"SMA" as const, smoothLength:typeof saved.smoothLength==="number"?saved.smoothLength:14, overbought:typeof saved.overbought==="number"?saved.overbought:70, oversold:typeof saved.oversold==="number"?saved.oversold:30, lineColor:typeof saved.lineColor==="string"?saved.lineColor:"#e6ad45", lineWidth:typeof saved.lineWidth==="number"?saved.lineWidth:2, lineStyles:saved.lineStyles&&typeof saved.lineStyles==="object"?saved.lineStyles as Record<string,LineStyle>:{}, showMain:saved.showMain!==false, showSecondary:saved.showSecondary!==false, visibleIntervals:Array.isArray(saved.visibleIntervals)?saved.visibleIntervals.filter((v):v is Interval=>intervalOptions.some(o=>o.value===v)):intervalOptions.map(o=>o.value) };
  } catch {
    return fallback;
  }
}

export function IndicatorLab() {
  const [initialSettings] = useState(loadLabSettings);
  const [market, setMarket] = useState<Market>(initialSettings.market);
  const [interval, setInterval] = useState<Interval>(initialSettings.interval);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [settingsTab,setSettingsTab]=useState<SettingsTab>("inputs");
  const [source,setSource]=useState<PriceSource>(initialSettings.source);
  const [smoothMethod,setSmoothMethod]=useState<"SMA"|"EMA">(initialSettings.smoothMethod);
  const [smoothLength,setSmoothLength]=useState(initialSettings.smoothLength);
  const [overbought,setOverbought]=useState(initialSettings.overbought);
  const [oversold,setOversold]=useState(initialSettings.oversold);
  const [lineColor,setLineColor]=useState(initialSettings.lineColor);
  const [lineWidth,setLineWidth]=useState(initialSettings.lineWidth);
  const [lineStyles,setLineStyles]=useState<Record<string,LineStyle>>(initialSettings.lineStyles as Record<string,LineStyle>);
  const [showMain,setShowMain]=useState(initialSettings.showMain);
  const [showSecondary,setShowSecondary]=useState(initialSettings.showSecondary);
  const [visibleIntervals,setVisibleIntervals]=useState<Interval[]>(initialSettings.visibleIntervals);
  const [indicator, setIndicator] = useState<IndicatorId>(initialSettings.indicator);
  const [parameters, setParameters] = useState<IndicatorParameters>(initialSettings.parameters);
  const [drafts, setDrafts] = useState<Partial<Record<keyof IndicatorParameters, string>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const priceHost = useRef<HTMLDivElement>(null);
  const oscillatorHost = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ market, interval, indicator, parameters, source, smoothMethod, smoothLength, overbought, oversold, lineColor, lineWidth, lineStyles, showMain, showSecondary, visibleIntervals }));
  }, [market, interval, indicator, parameters, source, smoothMethod, smoothLength, overbought, oversold, lineColor, lineWidth, lineStyles, showMain, showSecondary, visibleIntervals]);

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    const selected = intervalOptions.find(option => option.value === interval)!;
    const limit = 180 * selected.factor;
    fetch("https://api.binance.com/api/v3/klines?symbol=" + market + "&interval=" + selected.source + "&limit=" + limit)
      .then((response) => { if (!response.ok) throw new Error(`Binance antwortet mit HTTP ${response.status}`); return response.json(); })
      .then((rows: unknown[]) => {
        if (!Array.isArray(rows)) throw new Error("Unerwartetes Datenformat von Binance.");
        const parsed = rows.map((row) => {
          const values = row as (string | number)[];
          return { time: Math.floor(Number(values[0]) / 1000), open: Number(values[1]), high: Number(values[2]), low: Number(values[3]), close: Number(values[4]), volume: Number(values[5]) };
        });
        const minutes = interval === "10m" ? 10 : 45;
        if (active) setCandles(aggregateCandles(parsed, selected.factor, minutes));
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Marktdaten konnten nicht geladen werden."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [market, interval]);

  const output = useMemo(() => {
    if (!candles.length) return null;
    const values = candles.map(c => source === "open" ? c.open : source === "high" ? c.high : source === "low" ? c.low : source === "volume" ? c.volume : source === "hl2" ? (c.high+c.low)/2 : source === "hlc3" ? (c.high+c.low+c.close)/3 : source === "ohlc4" ? (c.open+c.high+c.low+c.close)/4 : source === "hlcc4" ? (c.high+c.low+2*c.close)/4 : c.close);
    const calculated = indicatorRegistry.calculate(indicator, values, parameters, {
      highs: candles.map((c) => c.high), lows: candles.map((c) => c.low), volumes: candles.map((c) => c.volume)
    });
    if (indicator === "rsi") return { ...calculated, series: { ...calculated.series, [smoothMethod]: smoothSeries(calculated.values, smoothLength, smoothMethod) } };
    return calculated;
  }, [candles, indicator, parameters, source, smoothMethod, smoothLength]);

  useEffect(() => {
    if (!priceHost.current || !oscillatorHost.current || !candles.length || !output) return;

    const priceChart = createChart(priceHost.current, {
      width: priceHost.current.clientWidth, height: 330,
      layout: { background: { color: "#111923" }, textColor: "#aab7c5", attributionLogo: false },
      grid: { vertLines: { color: "#202c38" }, horzLines: { color: "#202c38" } },
      rightPriceScale: { borderColor: "#334150" }, timeScale: { borderColor: "#334150", timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { color: "#78899a", width: 1 }, horzLine: { color: "#78899a" } }
    });
    const oscillatorChart = createChart(oscillatorHost.current, {
      width: oscillatorHost.current.clientWidth, height: 190,
      layout: { background: { color: "#111923" }, textColor: "#aab7c5", attributionLogo: false },
      grid: { vertLines: { color: "#202c38" }, horzLines: { color: "#202c38" } },
      rightPriceScale: { borderColor: "#334150" }, timeScale: { borderColor: "#334150", timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { color: "#78899a", width: 1 }, horzLine: { color: "#78899a" } }
    });

    const candleSeries = priceChart.addSeries(CandlestickSeries, {
      upColor: "#22b889", downColor: "#e35d68", borderUpColor: "#22b889", borderDownColor: "#e35d68",
      wickUpColor: "#22b889", wickDownColor: "#e35d68"
    });
    candleSeries.setData(candles.map((c) => ({ time: c.time as Time, open: c.open, high: c.high, low: c.low, close: c.close })));

    const addPriceLine = (values: readonly (number | null)[], color: string, title: string, width: LineStyle["width"]) => {
      const series = priceChart.addSeries(LineSeries, { color, lineWidth: width, title, priceLineVisible: false, lastValueVisible: true });
      series.setData(values.flatMap((v, i) => v === null ? [] : [{ time: candles[i].time as Time, value: v }]));
    };
    if (indicator === "sma" || indicator === "ema" || indicator === "bollinger" || indicator === "vwap") {
      addPriceLine(output.values, getLineStyle(0).color, labels[indicator], getLineStyle(0).width);
      Object.entries(output.series ?? {}).forEach(([name, values], i) => addPriceLine(values, getLineStyle(i + 1).color, name, getLineStyle(i + 1).width));
    }

    const inScope = visibleIntervals.includes(interval);
    const lines = [{ name: labels[indicator], values: output.values }, ...Object.entries(output.series ?? {}).map(([name, values]) => ({ name, values }))];
    const oscillatorSeries = lines.map((line, index) => {
      const series = oscillatorChart.addSeries(LineSeries, { color: getLineStyle(index).color, lineWidth: getLineStyle(index).width, title: line.name, priceLineVisible: false, visible: inScope && (index === 0 ? showMain : showSecondary) });
      series.setData(line.values.flatMap((v, i) => v === null ? [] : [{ time: candles[i].time as Time, value: v }]));
      return { series, values: line.values };
    });
    if (indicator === "rsi" || indicator === "stochRsi" || indicator === "stochastic" || indicator === "mfi") {
      [oversold, overbought].forEach((value) => {
        const line = oscillatorChart.addSeries(LineSeries, { color: "#657587", lineStyle: 2, lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
        line.setData(candles.map(c => ({ time: c.time as Time, value })));
      });
    }

    // Both charts share one logical time range, so panning and zooming stay aligned.
    let syncingRange = false;
    const syncRange = (source: typeof priceChart, target: typeof oscillatorChart) => {
      const range = source.timeScale().getVisibleLogicalRange();
      if (!range || syncingRange) return;
      syncingRange = true;
      target.timeScale().setVisibleLogicalRange(range);
      syncingRange = false;
    };
    const onPriceRange = () => syncRange(priceChart, oscillatorChart);
    const onOscillatorRange = () => syncRange(oscillatorChart, priceChart);
    priceChart.timeScale().subscribeVisibleLogicalRangeChange(onPriceRange);
    oscillatorChart.timeScale().subscribeVisibleLogicalRangeChange(onOscillatorRange);

    // Mirror the crosshair at the same candle/time in the other chart.
    const timeToIndex = new Map(candles.map((c, i) => [c.time, i]));
    const onPriceCrosshair = (param: { time?: Time; point?: { x: number; y: number } }) => {
      if (!param.time) { oscillatorChart.clearCrosshairPosition(); return; }
      const index = timeToIndex.get(Number(param.time));
      if (index === undefined) return;
      const value = oscillatorSeries[0]?.values[index];
      if (value !== null && value !== undefined) oscillatorChart.setCrosshairPosition(value, param.time, oscillatorSeries[0].series);
      else oscillatorChart.clearCrosshairPosition();
    };
    const onOscillatorCrosshair = (param: { time?: Time; point?: { x: number; y: number } }) => {
      if (!param.time) { priceChart.clearCrosshairPosition(); return; }
      const index = timeToIndex.get(Number(param.time));
      if (index === undefined) return;
      priceChart.setCrosshairPosition(candles[index].close, param.time, candleSeries);
    };
    priceChart.subscribeCrosshairMove(onPriceCrosshair);
    oscillatorChart.subscribeCrosshairMove(onOscillatorCrosshair);

    const resizePrice = () => priceChart.applyOptions({ width: priceHost.current?.clientWidth ?? 600 });
    const resizeOscillator = () => oscillatorChart.applyOptions({ width: oscillatorHost.current?.clientWidth ?? 600 });
    const priceObserver = new ResizeObserver(resizePrice);
    const oscillatorObserver = new ResizeObserver(resizeOscillator);
    priceObserver.observe(priceHost.current);
    oscillatorObserver.observe(oscillatorHost.current);
    priceChart.timeScale().fitContent();
    oscillatorChart.timeScale().fitContent();
    const initialRange = priceChart.timeScale().getVisibleLogicalRange();
    if (initialRange) oscillatorChart.timeScale().setVisibleLogicalRange(initialRange);

    return () => {
      priceChart.timeScale().unsubscribeVisibleLogicalRangeChange(onPriceRange);
      oscillatorChart.timeScale().unsubscribeVisibleLogicalRangeChange(onOscillatorRange);
      priceChart.unsubscribeCrosshairMove(onPriceCrosshair);
      oscillatorChart.unsubscribeCrosshairMove(onOscillatorCrosshair);
      priceObserver.disconnect();
      oscillatorObserver.disconnect();
      priceChart.remove();
      oscillatorChart.remove();
    };
  }, [candles, indicator, output, visibleIntervals, interval, lineColor, lineWidth, showMain, showSecondary, oversold, overbought]);

  const styleLineDefinitions = [{ key: "line-0", name: labels[indicator] }, ...Object.keys(output?.series ?? {}).map((name, index) => ({ key: `line-${index + 1}`, name }))];
  const getLineStyle = (index: number): LineStyle => lineStyles[`line-${index}`] ?? { color: index === 0 ? lineColor : colors[index % colors.length], width: (index === 0 ? lineWidth : 2) as LineStyle["width"] };
  const updateLineStyle = (key: string, patch: Partial<LineStyle>) => setLineStyles(old => ({ ...old, [key]: { ...(old[key] ?? { color: key === "line-0" ? lineColor : colors[Number(key.split("-")[1]) % colors.length], width: key === "line-0" ? lineWidth as LineStyle["width"] : 2 as LineStyle["width"] }), ...patch } }));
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
    <div className="lab-settings-tabs" role="tablist" aria-label="Indikator-Einstellungen">
      <button type="button" className={settingsTab==="inputs"?"active":""} onClick={()=>setSettingsTab("inputs")}>Eingaben</button>
      <button type="button" className={settingsTab==="style"?"active":""} onClick={()=>setSettingsTab("style")}>Stil</button>
      <button type="button" className={settingsTab==="visibility"?"active":""} onClick={()=>setSettingsTab("visibility")}>Sichtbarkeit</button>
    </div>
    {settingsTab==="style" && <div className="lab-toolbar">
      <div className="lab-line-style-list">{styleLineDefinitions.map((line,index)=>{const style=getLineStyle(index);return <div className="lab-line-style-row" key={line.key}><strong>{line.name}</strong><label className="lab-field">Linienfarbe<input aria-label={`${line.name} Linienfarbe`} type="color" value={style.color} onChange={e=>updateLineStyle(line.key,{color:e.target.value})}/></label><label className="lab-field">Linienstärke<select aria-label={`${line.name} Linienstärke`} value={style.width} onChange={e=>updateLineStyle(line.key,{width:Number(e.target.value) as LineStyle["width"]})}><option value="1">Dünn</option><option value="2">Normal</option><option value="3">Dick</option><option value="4">Sehr dick</option></select></label></div>;})}</div>
      <label className="lab-check"><input type="checkbox" checked={showMain} onChange={e=>setShowMain(e.target.checked)}/>Hauptlinie anzeigen</label>
      <label className="lab-check"><input type="checkbox" checked={showSecondary} onChange={e=>setShowSecondary(e.target.checked)}/>Zusatzlinien anzeigen</label>
    </div>}
    {settingsTab==="visibility" && <div className="lab-visibility"><p className="muted">Zeiträume, in denen der Indikator sichtbar sein soll.</p><div className="lab-visibility-grid">{intervalOptions.map(o=><label className="lab-check" key={o.value}><input type="checkbox" checked={visibleIntervals.includes(o.value)} onChange={e=>setVisibleIntervals(old=>e.target.checked?[...old,o.value]:old.filter(v=>v!==o.value))}/>{o.label}</label>)}</div></div>}
    {settingsTab==="inputs" && <div className="lab-toolbar">
      <label className="lab-field">Markt<select value={market} onChange={(e) => setMarket(e.target.value as Market)}><option value="SOLUSDT">SOL / USDT</option><option value="BTCUSDT">BTC / USDT</option><option value="ETHUSDT">ETH / USDT</option></select></label>
      <label className="lab-field">Zeitraum<select value={interval} onChange={(e) => setInterval(e.target.value as Interval)}>{intervalOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <label className="lab-field">Indikator<select value={indicator} onChange={(e) => { const id = e.target.value as IndicatorId; setIndicator(id); setParameters(defaults[id]); setDrafts({}); }}>{Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label className="lab-field">Quelle<select value={source} onChange={e=>setSource(e.target.value as PriceSource)}>{sources.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
      {indicator === "rsi" && <>
        <label className="lab-field">Glättung<select value={smoothMethod} onChange={e=>setSmoothMethod(e.target.value as "SMA"|"EMA")}><option value="SMA">SMA</option><option value="EMA">EMA</option></select></label>
        <label className="lab-field">Glättungslänge<input type="number" min="1" max="500" value={smoothLength} onChange={e=>setSmoothLength(Math.max(1,Math.min(500,Number(e.target.value)||1)))}/></label>
      </>}
      {["rsi","stochRsi","stochastic","mfi"].includes(indicator) && <>
        <label className="lab-field">Überkauft<input type="number" min="1" max="100" value={overbought} onChange={e=>setOverbought(Math.max(1,Math.min(100,Number(e.target.value)||1)))}/></label>
        <label className="lab-field">Überverkauft<input type="number" min="0" max="99" value={oversold} onChange={e=>setOversold(Math.max(0,Math.min(99,Number(e.target.value)||0)))}/></label>
      </>}
      {indicator === "macd" ? <>{numericControl("fastPeriod", "Schnelle EMA")}{numericControl("slowPeriod", "Langsame EMA", 2)}{numericControl("signalPeriod", "Signal-EMA")}</> :
        indicator === "stochRsi" ? <>{numericControl("rsiPeriod", "RSI-Periode", 2)}{numericControl("stochasticPeriod", "Stochastic-Periode")}{numericControl("smoothK", "%K-Glättung")}{numericControl("smoothD", "%D-Glättung")}</> :
        indicator === "stochastic" ? <>{numericControl("period", "Stochastic-Periode")}{numericControl("fastPeriod", "%K-Glättung")}{numericControl("signalPeriod", "%D-Glättung")}</> :
        <>{numericControl("period", "Periode")}{indicator === "bollinger" && numericControl("standardDeviations", "Standardabweichung", 0, 5, 0.1)}</>}
    </div>}
    <div className="lab-market-state">{loading ? "Lade echte Marktdaten von Binance …" : error ? error : `${candles.length} echte Kerzen · ${market.replace("USDT", " / USDT")} · ${interval}`}</div>
    {error ? <div className="lab-error">Marktdaten konnten nicht geladen werden. Bitte Verbindung prüfen oder später erneut versuchen.</div> : <>
      <div className="lab-chart-card"><div className="lab-chart-heading"><strong>{market.replace("USDT", " / USDT")}</strong><span>Kerzenchart {needsChartOverlay ? "· Indikator im Kurschart" : ""}</span></div><div className="lab-chart" ref={priceHost}/></div>
      <div className="lab-chart-card"><div className="lab-chart-heading"><strong>{labels[indicator]}</strong><span>{latest === null ? "Wert wird berechnet" : `Aktueller Wert: ${latest.toFixed(4)}`}</span></div><div className="lab-oscillator" ref={oscillatorHost}/></div>
      <section className="lab-explanation" aria-labelledby="indicator-explanation-title">
        <p className="eyebrow">WISSEN &amp; INTERPRETATION</p><h3 id="indicator-explanation-title">{labels[indicator]} – Funktionsweise und Anwendung</h3>
        <p className="lab-explanation-intro">{indicatorGuides[indicator].intro}</p>
        <div className="lab-explanation-grid">
          <article><h4>Berechnung und Funktionsweise</h4><p>{indicatorGuides[indicator].mechanics}</p></article>
          <article><h4>Werte richtig interpretieren</h4><p>{indicatorGuides[indicator].interpretation}</p></article>
          <article><h4>Mögliche Kauf- und Verkaufshinweise</h4><p>{indicatorGuides[indicator].signals}</p></article>
          <article><h4>Einstellungen und Parameter</h4><p>{indicatorGuides[indicator].parameters}</p></article>
          <article className="lab-explanation-wide"><h4>Stärken, Grenzen und Fehlsignale</h4><p>{indicatorGuides[indicator].limits}</p></article>
        </div><p className="lab-explanation-disclaimer">Technische Interpretationshilfen, keine garantierten Signale oder Anlageempfehlungen. Aussagekraft hängt von Markt, Zeitintervall und weiteren Informationen ab.</p>
      </section>
      <p className="lab-footnote">Marktdaten: Binance Spot · Die letzte Kerze kann noch laufen. Die Charts dienen der Analyse und erzeugen keine Handelssignale.</p>
    </>}
  </section>;
}
