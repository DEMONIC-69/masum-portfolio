import type { MarketFeed, Timeframe } from './marketFeedTypes';

const publicSymbols: Record<string, { symbol: string; proxy?: string }> = {
  xau: { symbol: 'XAUUSD' },
  nasdaq: { symbol: 'USTEC', proxy: 'US Tech 100 CFD' },
  nifty: { symbol: 'IN50', proxy: 'India 50 CFD' },
  sp500: { symbol: 'US500', proxy: 'US SPX 500 CFD' },
  eurusd: { symbol: 'EURUSD' },
  oil: { symbol: 'USOIL', proxy: 'US oil CFD' },
};

function calendarBars(rows: MarketFeed['candles'], timeframe: Timeframe) {
  const groups: (MarketFeed['candles'][number] & { key: number })[] = [];
  for (const row of rows) {
    const date = new Date(row.time * 1000);
    const day = Math.floor(row.time / 86400);
    const key = timeframe === '1mo' ? date.getUTCFullYear() * 12 + date.getUTCMonth() : Math.floor((day + 3) / 7);
    const last = groups[groups.length - 1];
    if (!last || last.key !== key) groups.push({ ...row, key });
    else { last.high = Math.max(last.high, row.high); last.low = Math.min(last.low, row.low); last.close = row.close; }
  }
  return groups.slice(1, -1).map(({ time, open, high, low, close }) => ({ time, open, high, low, close }));
}

export async function loadMarketFeed(market: string, interval: Timeframe, signal: AbortSignal): Promise<MarketFeed> {
  // Prefer configured exchange coverage; otherwise use the public browser feed.
  try {
    const response = await fetch('https://masum-market-sentiment.masumkaji.workers.dev/candles?market=' + market + '&interval=' + interval, { signal });
    if (response.ok) {
      const feed = await response.json() as MarketFeed;
      if (feed.candles?.length) return feed;
    }
  } catch { if (signal.aborted) throw new Error('Request cancelled'); }
  // The public provider supports direct browser display. Keep its raw feed
  // between the provider and the visitor.
  const item = publicSymbols[market];
  if (item) {
    try {
      const period = interval === '1w' || interval === '1mo' ? '1d' : interval;
      const url = 'https://biquote.io/api/' + item.symbol + '/ohlc?interval=' + period + '&limit=1000';
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error('Feed unavailable');
      const data = await response.json() as { bars: { openTime: string; open: number; high: number; low: number; close: number; isOpen: boolean }[] };
      const normalize = (b: typeof data.bars[number]) => ({
        time: Date.parse(b.openTime) / 1000, open: Number(b.open), high: Number(b.high), low: Number(b.low), close: Number(b.close),
      });
      const valid = (c: ReturnType<typeof normalize>) => [c.time, c.open, c.high, c.low, c.close].every(Number.isFinite) && c.close > 0;
      const openBar = data.bars.find(b => b.isOpen);
      const duration: Record<Timeframe, number> = { '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400, '1d': 86400, '1w': 604800, '1mo': 2678400 };
      const candidate = openBar && interval !== '1w' && interval !== '1mo' ? normalize(openBar) : undefined;
      const liveCandle = candidate && valid(candidate) && Date.now() / 1000 - candidate.time < duration[interval] * 2 ? candidate : undefined;
      let candles = data.bars.filter(b => !b.isOpen).map(normalize).filter(valid)
        .sort((a, b) => a.time - b.time);
      const latest = candles[candles.length - 1];
      if (!latest || Date.now() - latest.time * 1000 > 14 * 86400000) throw new Error('Feed stale');
      if (interval === '1w' || interval === '1mo') candles = calendarBars(candles, interval);
      if (candles.length) return { candles, source: 'biquote', instrument: item.symbol, proxy: item.proxy, liveCandle };
    } catch { if (signal.aborted) throw new Error('Request cancelled'); }
  }
  throw new Error('Feed unavailable');
}

