export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' | '1w' | '1mo';
export type MarketCandle = { time: number; open: number; high: number; low: number; close: number };
export type MarketFeed = { candles: MarketCandle[]; liveCandle?: MarketCandle; source: string; instrument: string; proxy?: string | null };

