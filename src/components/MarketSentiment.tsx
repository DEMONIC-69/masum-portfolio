import { loadMarketFeed } from '../marketFeed';
import type { MarketFeed } from '../marketFeedTypes';
import { useEffect, useMemo, useState } from 'react';

const markets = [
  { id: 'xau', name: 'Gold', ticker: 'XAUUSD', group: 'Commodities' },
  { id: 'nasdaq', name: 'Nasdaq 100', ticker: 'NDX', group: 'US indices' },
  { id: 'btc', name: 'Bitcoin', ticker: 'BTCUSD', group: 'Crypto' },
  { id: 'nifty', name: 'Nifty 50', ticker: 'NIFTY', group: 'India' },
  { id: 'sensex', name: 'Sensex', ticker: 'SENSEX', group: 'India' },
  { id: 'banknifty', name: 'Bank Nifty', ticker: 'BANKNIFTY', group: 'India' },
  { id: 'sp500', name: 'S&P 500', ticker: 'SPX', group: 'US indices' },
  { id: 'eurusd', name: 'Euro / US dollar', ticker: 'EURUSD', group: 'Forex' },
  { id: 'oil', name: 'Crude oil', ticker: 'WTI', group: 'Commodities' },
] as const;
const intervals = ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w', '1mo'] as const;
type Interval = typeof intervals[number];
type Candle = { time: number; open: number; high: number; low: number; close: number };
type Feed = MarketFeed;

function regime(candles: Candle[], i: number, window: number, momentum: number) {
  const average = candles.slice(i - window + 1, i + 1).reduce((sum, c) => sum + c.close, 0) / window;
  return { above: candles[i].close >= average, rising: candles[i].close >= candles[i - momentum].close, average };
}

function analyze(candles: Candle[], interval: Interval) {
  const window = interval === '1mo' ? 3 : 20;
  const momentumWindow = interval === '1mo' ? 2 : 5;
  if (candles.length < window + 13) return null;
  const last = candles.length - 1;
  const current = regime(candles, last, window, momentumWindow);
  let up = 0, down = 0, flat = 0;
  for (let i = Math.max(window - 1, momentumWindow); i < last; i++) {
    const past = regime(candles, i, window, momentumWindow);
    if (past.above !== current.above || past.rising !== current.rising) continue;
    const change = candles[i + 1].close - candles[i].close;
    if (change > 0) up++;
    else if (change < 0) down++;
    else flat++;
  }
  const baseline = up + down < 20;
  if (baseline) {
    up = 0; down = 0; flat = 0;
    for (let i = Math.max(window - 1, momentumWindow); i < last; i++) {
      const change = candles[i + 1].close - candles[i].close;
      if (change > 0) up++;
      else if (change < 0) down++;
      else flat++;
    }
  }
  const sample = up + down;
  const probability = sample >= 12 ? Math.round(100 * (up + 1) / (sample + 2)) : null;
  const direction = probability === null ? 'Insufficient history' : probability >= 55 ? 'Bullish' : probability <= 45 ? 'Bearish' : 'Neutral';
  const momentum = 100 * (candles[last].close / candles[last - momentumWindow].close - 1);
  return { ...current, sample, flat, probability, direction, momentum, baseline, window, momentumWindow };
}

function Sparkline({ candles }: { candles: Candle[] }) {
  const values = candles.slice(-80).map(c => c.close);
  const min = Math.min(...values), max = Math.max(...values);
  const points = values.map((v, i) => [i * 600 / Math.max(1, values.length - 1), 110 - 96 * (v - min) / (max - min || 1)]);
  const line = points.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  return <svg viewBox="0 0 600 125" preserveAspectRatio="none" role="img" aria-label="Recent closing prices" className="mt-5 h-32 w-full overflow-visible">
    <path d={line + ' L600 125 L0 125 Z'} fill="currentColor" opacity=".08" />
    <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
  </svg>;
}

export default function MarketSentiment() {
  const [market, setMarket] = useState<typeof markets[number]['id']>('xau');
  const [interval, setInterval] = useState<Interval>('1h');
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const selected = markets.find(item => item.id === market)!;
  const analysis = useMemo(() => feed ? analyze(feed.candles, interval) : null, [feed, interval]);

  useEffect(() => {
    const controller = new AbortController();
    setFeed(null); setError(''); setLoadedAt(null);
    const load = async () => {
      try {
        const data = await loadMarketFeed(market, interval, controller.signal);
        if (!Array.isArray(data.candles) || !data.candles.length) throw new Error('No candles');
        if (!controller.signal.aborted) { setFeed(data); setLoadedAt(new Date()); setError(''); }
      } catch {
        if (!controller.signal.aborted) setError('No current feed is available for this market or timeframe. Try another selection or refresh later.');
      }
    };
    void load();
    const timer = window.setInterval(() => { if (!document.hidden) void load(); }, 60000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [market, interval, refresh]);

  const last = feed ? feed.candles[feed.candles.length - 1] : undefined;
  const tone = analysis?.direction === 'Bullish' ? 'text-emerald-400' : analysis?.direction === 'Bearish' ? 'text-rose-400' : 'text-gold-bright';
  const stale = last && Date.now() - last.time * 1000 > ({ '1m': 180000, '5m': 900000, '15m': 2700000, '30m': 5400000, '1h': 10800000, '4h': 43200000, '1d': 345600000, '1w': 1814400000, '1mo': 7776000000 }[interval]);

  return <main className="min-h-screen bg-ink px-4 py-8 text-bone sm:px-8 sm:py-12">
    <div className="mx-auto max-w-6xl">
      <nav className="mb-9 flex justify-between gap-4 text-sm" aria-label="Portfolio">
        <a href="/" className="font-bold uppercase tracking-[.2em] text-gold-bright">Masum Kaji</a>
        <a href="/newsletter/" className="text-mist hover:text-bone">Market Notes ↗</a>
      </nav>
      <p className="text-xs font-semibold uppercase tracking-[.22em] text-gold-bright">Market dashboard</p>
      <h1 className="mt-3 font-display text-[clamp(3rem,7vw,6rem)] leading-[.95]">Live Markets Sentiment</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-mist">Explore price-based market momentum across gold, indices, crypto and currencies. Data may be delayed or last updated when the market closed.</p>
      <section className="mt-8" aria-label="Market selection">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-mist">Select market</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {markets.map(item => <button key={item.id} type="button" aria-pressed={market === item.id} onClick={() => setMarket(item.id)}
            className={'rounded-xl border p-3 text-left transition ' + (market === item.id ? 'border-gold-bright bg-gold/10' : 'border-white/15 bg-ink-2 hover:border-gold/60')}>
            <span className="block text-sm font-semibold">{item.name}</span>
            <span className="mt-1 block text-xs text-mist">{item.ticker} · {item.group}</span>
          </button>)}
        </div>
      </section>
      <section className="mt-7" aria-label="Timeframe selection">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-mist">Timeframe</h2>
        <div className="flex flex-wrap gap-2">
          {intervals.map(item => <button key={item} type="button" aria-pressed={interval === item} onClick={() => setInterval(item)}
            className={'min-h-10 min-w-12 rounded-lg border px-3 text-sm ' + (interval === item ? 'border-gold-bright bg-gold/15 text-gold-bright' : 'border-white/15 text-mist hover:border-gold/60')}>{item}</button>)}
        </div>
      </section>
      <section className="mt-7 rounded-2xl border border-white/15 bg-gradient-to-br from-[#222018] via-ink-2 to-ink p-5 sm:p-8" aria-live="polite">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs uppercase tracking-widest text-gold-bright">{selected.ticker} · {interval}</p>
            <h2 className="mt-2 font-display text-4xl">{selected.name}</h2></div>
          <button type="button" onClick={() => setRefresh(v => v + 1)} className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:border-gold">Refresh</button>
        </div>
        {!feed && !error && <p className="mt-6 text-mist">Loading market data…</p>}
        {error && <p role="status" className="mt-6 text-mist">{error}{['nifty', 'sensex', 'banknifty'].includes(market) && ' Exchange-index coverage requires a configured data provider.'}</p>}
        {feed && last && <>
          {feed.proxy && <p className="mt-4 rounded-lg border border-gold/40 p-3 text-sm text-gold-bright">Showing {feed.proxy} ({feed.instrument}), a proxy for {selected.name}. Prices may differ from the official index.</p>}
          <p className="mt-5 text-3xl tabular-nums">{last.close.toLocaleString('en-US', { maximumFractionDigits: 4 })}</p>
          <p className="mt-1 text-xs text-mist">{feed.source === 'biquote' ? <a className="underline" href="https://api.biquote.io/docs/" target="_blank" rel="noreferrer">biquote</a> : feed.source} · Last closed candle opened {new Date(last.time * 1000).toLocaleString()} {stale ? '· Older data / market may be closed' : ''}</p>
          <div className={tone}><Sparkline candles={feed.candles} /></div>
          {analysis ? <div className="mt-5 grid gap-5 border-t border-white/15 pt-5 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-xs uppercase tracking-widest text-mist">Price sentiment</p>
              <h3 className={'mt-2 font-display text-4xl ' + tone}>{analysis.direction}</h3>
              {analysis.probability !== null ? <>
                <div className="mt-4 flex h-3 overflow-hidden rounded-full" aria-label={analysis.probability + '% estimated upward probability'}>
                  <span className="bg-emerald-400" style={{ width: analysis.probability + '%' }} />
                  <span className="bg-rose-400" style={{ width: (100 - analysis.probability) + '%' }} />
                </div>
                <p className="mt-2 text-xs text-mist">Next close, conditional on a non-flat move</p>
                <div className="mt-2 flex justify-between gap-2 text-sm"><span className="text-emerald-400">Up {analysis.probability}%</span><span className="text-rose-400">Down {100 - analysis.probability}%</span></div>
              </> : <p className="mt-3 text-sm text-mist">Insufficient non-flat historical moves. No probability shown.</p>}
            </div>
            <div><h3 className="font-semibold">Automated analysis</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">Price is {analysis.above ? 'at or above' : 'below'} its {analysis.window}-candle average. The last {analysis.momentumWindow} candles moved {analysis.momentum >= 0 ? '+' : ''}{analysis.momentum.toFixed(2)}%. Momentum is {analysis.rising ? 'positive or flat' : 'negative'} on this timeframe.</p>
              <p className="mt-2 text-sm text-mist">{analysis.baseline ? 'All-history baseline' : 'Comparable historical moves'} · {analysis.sample} non-flat, {analysis.flat} flat.</p>
            </div>
          </div> : <p className="mt-4 text-mist">Not enough closed candles to calculate sentiment.</p>}
          {loadedAt && <p className="mt-4 text-xs text-mist">Checked {loadedAt.toLocaleTimeString()} · Refreshes every minute while visible</p>}
        </>}
      </section>
      <details className="mt-7 rounded-xl border border-white/15 p-5 text-sm text-mist">
        <summary className="cursor-pointer font-semibold text-bone">How are the probabilities calculated?</summary>
        <p className="mt-3 leading-relaxed">This rule-based analysis compares the current position relative to the 20-candle average and five-candle momentum with past candles in the same conditions. Monthly views use three and two candles. If fewer than 20 comparable moves exist, the meter uses the overall historical baseline. It estimates the next close direction from non-flat moves, adding one to each count. At least 12 non-flat moves are required.</p>
        <p className="mt-2 leading-relaxed">These are historical estimates, not calibrated forecasts or trade signals. Market data can be delayed, and the latest candle is excluded. Weekly and monthly biquote candles are grouped from daily prices in UTC. Data availability varies by market and provider. This tool is educational and does not provide personalized financial advice.</p>
      </details>
      <p className="mt-6 text-sm"><a href="/newsletter/" className="text-gold-bright underline underline-offset-4">Get Market Notes by email →</a></p>
    </div>
  </main>;
}

