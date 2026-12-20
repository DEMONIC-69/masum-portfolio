import type { MarketCandle, Timeframe } from './marketFeedTypes';

type Counts = { up: number; down: number };
export function replayEffectiveness(candles: MarketCandle[], interval: Timeframe) {
  const window = interval === '1mo' ? 3 : 20;
  const momentum = interval === '1mo' ? 2 : 5;
  const groups: Record<string, Counts> = {};
  const all: Counts = { up: 0, down: 0 };
  const results: boolean[] = [];
  for (let i = Math.max(window - 1, momentum); i < candles.length - 1; i++) {
    let sum = 0;
    for (let j = i - window + 1; j <= i; j++) sum += candles[j].close;
    const key = String(candles[i].close >= sum / window) + ':' + String(candles[i].close >= candles[i - momentum].close);
    const group = groups[key] ??= { up: 0, down: 0 };
    const history = group.up + group.down >= 20 ? group : all;
    const sample = history.up + history.down;
    const probability = sample >= 12 ? Math.round(100 * (history.up + 1) / (sample + 2)) : null;
    const change = candles[i + 1].close - candles[i].close;
    // Score each call using only observations available at that candle's close.
    if (change !== 0) {
      if (probability !== null && (probability >= 55 || probability <= 45)) {
        results.push((probability >= 55) === (change > 0));
      }
      if (change > 0) { group.up++; all.up++; }
      else { group.down++; all.down++; }
    }
  }
  const recent = results.slice(-100);
  const correct = recent.filter(Boolean).length;
  return { calls: recent.length, correct, percent: recent.length >= 20 ? Math.round(100 * correct / recent.length) : null };
}
