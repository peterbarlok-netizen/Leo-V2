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
  const trueRanges = input.closes.map((_, index) => {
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


export interface StochasticOutput {
  readonly k: readonly (number | null)[];
  readonly d: readonly (number | null)[];
}

export function calculateStochastic(input: OhlcInput, period = 14, smoothK = 3, smoothD = 3): StochasticOutput {
  if (![period, smoothK, smoothD].every((v) => Number.isInteger(v) && v >= 1)) throw new RangeError("Stochastic periods must be positive integers.");
  validateAligned(input);
  const raw: (number | null)[] = Array(input.closes.length).fill(null);
  for (let i = period - 1; i < input.closes.length; i++) {
    const high = Math.max(...input.highs.slice(i - period + 1, i + 1));
    const low = Math.min(...input.lows.slice(i - period + 1, i + 1));
    raw[i] = high === low ? 50 : ((input.closes[i] - low) / (high - low)) * 100;
  }
  const k = smoothNullable(raw, smoothK);
  return { k, d: smoothNullable(k, smoothD) };
}

function smoothNullable(values: readonly (number | null)[], period: number): (number | null)[] {
  const output: (number | null)[] = Array(values.length).fill(null);
  for (let i = period - 1; i < values.length; i++) {
    const window = values.slice(i - period + 1, i + 1);
    if (window.every((v): v is number => v !== null)) output[i] = window.reduce((sum, v) => sum + v, 0) / period;
  }
  return output;
}

export function calculateStochasticRsi(values: readonly number[], rsiPeriod = 14, stochasticPeriod = 14, smoothK = 3, smoothD = 3): StochasticOutput {
  const rsi = (awaitRsi(values, rsiPeriod));
  const raw: (number | null)[] = Array(values.length).fill(null);
  for (let i = 0; i < values.length; i++) {
    const window = rsi.slice(Math.max(0, i - stochasticPeriod + 1), i + 1);
    if (window.length === stochasticPeriod && window.every((v): v is number => v !== null)) {
      const min = Math.min(...window), max = Math.max(...window);
      raw[i] = max === min ? 50 : ((rsi[i]! - min) / (max - min)) * 100;
    }
  }
  const k = smoothNullable(raw, smoothK);
  return { k, d: smoothNullable(k, smoothD) };
}

function awaitRsi(values: readonly number[], period: number): readonly (number | null)[] {
  const output: (number | null)[] = Array(values.length).fill(null);
  if (!Number.isInteger(period) || period < 2) throw new RangeError("RSI period must be at least 2.");
  if (values.some(v => !Number.isFinite(v))) throw new TypeError("RSI input values must be finite.");
  if (values.length <= period) return output;
  let gain = 0, loss = 0;
  for (let i = 1; i <= period; i++) { const d = values[i] - values[i - 1]; gain += Math.max(d, 0); loss += Math.max(-d, 0); }
  gain /= period; loss /= period;
  const rsi = (g: number, l: number) => l === 0 ? (g === 0 ? 50 : 100) : g === 0 ? 0 : 100 - 100 / (1 + g / l);
  output[period] = rsi(gain, loss);
  for (let i = period + 1; i < values.length; i++) { const d = values[i] - values[i - 1]; gain = (gain * (period - 1) + Math.max(d, 0)) / period; loss = (loss * (period - 1) + Math.max(-d, 0)) / period; output[i] = rsi(gain, loss); }
  return output;
}

export function calculateAdx(input: OhlcInput, period = 14): { adx: readonly (number | null)[]; plusDi: readonly (number | null)[]; minusDi: readonly (number | null)[] } {
  if (!Number.isInteger(period) || period < 2) throw new RangeError("ADX period must be at least 2.");
  validateAligned(input);
  const tr: number[] = [], plus: number[] = [], minus: number[] = [];
  for (let i = 0; i < input.closes.length; i++) {
    const up = i ? input.highs[i] - input.highs[i - 1] : 0;
    const down = i ? input.lows[i - 1] - input.lows[i] : 0;
    plus.push(up > down && up > 0 ? up : 0); minus.push(down > up && down > 0 ? down : 0);
    tr.push(i ? Math.max(input.highs[i] - input.lows[i], Math.abs(input.highs[i] - input.closes[i - 1]), Math.abs(input.lows[i] - input.closes[i - 1])) : input.highs[i] - input.lows[i]);
  }
  const pdi: (number | null)[] = Array(tr.length).fill(null), mdi: (number | null)[] = Array(tr.length).fill(null), dx: (number | null)[] = Array(tr.length).fill(null);
  let smTr=0, smP=0, smM=0;
  for(let i=0;i<tr.length;i++){ if(i<period){smTr+=tr[i];smP+=plus[i];smM+=minus[i];} else {smTr=smTr-smTr/period+tr[i];smP=smP-smP/period+plus[i];smM=smM-smM/period+minus[i];}
    if(i>=period-1 && smTr!==0){pdi[i]=100*smP/smTr;mdi[i]=100*smM/smTr;dx[i]=100*Math.abs(pdi[i]!-mdi[i]!)/(pdi[i]!+mdi[i]! || 1);}
  }
  const adx: (number|null)[]=Array(tr.length).fill(null); const first=2*period-2;
  if(tr.length>first){let value=dx.slice(period-1,first+1).reduce<number>((sum,v)=>sum+(v??0),0)/period;adx[first]=value;for(let i=first+1;i<tr.length;i++){value=(value*(period-1)+(dx[i]??0))/period;adx[i]=value;}}
  return {adx,plusDi:pdi,minusDi:mdi};
}

export function calculateVwap(input: OhlcInput, volumes: readonly number[]): readonly (number|null)[] {
  validateAligned(input); if(volumes.length!==input.closes.length) throw new RangeError("VWAP volume series must align with prices.");
  validateSeries(volumes,"VWAP volume"); if(volumes.some(v=>v<0)) throw new RangeError("Volume cannot be negative.");
  let pv=0,vol=0; return input.closes.map((_,i)=>{const typical=(input.highs[i]+input.lows[i]+input.closes[i])/3;pv+=typical*volumes[i];vol+=volumes[i];return vol===0?null:pv/vol;});
}

export function calculateObv(closes: readonly number[], volumes: readonly number[]): readonly number[] {
  if(closes.length!==volumes.length) throw new RangeError("OBV inputs must align."); validateSeries(closes,"OBV close");validateSeries(volumes,"OBV volume");
  if(volumes.some(v=>v<0)) throw new RangeError("Volume cannot be negative.");
  let total=0;return closes.map((v,i)=>{if(i>0)total+=v>closes[i-1]?volumes[i]:v<closes[i-1]?-volumes[i]:0;return total;});
}

export function calculateMfi(input: OhlcInput, volumes: readonly number[], period=14): readonly (number|null)[] {
  validateAligned(input);if(volumes.length!==input.closes.length)throw new RangeError("MFI inputs must align.");if(!Number.isInteger(period)||period<1)throw new RangeError("MFI period must be positive.");
  validateSeries(volumes,"MFI volume");const flow=input.closes.map((_,i)=>(input.highs[i]+input.lows[i]+input.closes[i])/3*volumes[i]);const out:(number|null)[]=Array(flow.length).fill(null);
  for(let i=period;i<flow.length;i++){let pos=0,neg=0;for(let j=i-period+1;j<=i;j++){const prev=(input.highs[j-1]+input.lows[j-1]+input.closes[j-1])/3;if((input.highs[j]+input.lows[j]+input.closes[j])/3>prev)pos+=flow[j];else neg+=flow[j];}out[i]=neg===0?(pos===0?50:100):100-100/(1+pos/neg);}
  return out;
}

export function calculateRoc(values: readonly number[], period=12): readonly (number|null)[] {
  if(!Number.isInteger(period)||period<1)throw new RangeError("ROC period must be positive.");validateSeries(values,"ROC input");
  return values.map((v,i)=>i<period||values[i-period]===0?null:(v/values[i-period]-1)*100);
}
