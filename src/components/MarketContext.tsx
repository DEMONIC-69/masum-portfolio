import { useEffect, useMemo, useState } from 'react';
import type { MarketFeed, Timeframe } from '../marketFeedTypes';
import { replayEffectiveness } from '../marketEffectiveness';

type MarketDetails = { name: string; symbol: string; countries: string; country: string; terms: RegExp; search: string };
const details: Record<string, MarketDetails> = {
  xau: { name: 'Gold', symbol: 'XAUUSD', countries: 'US', country: 'US', terms: /\b(gold|xauusd|bullion)\b/i, search: 'gold market XAUUSD' },
  nasdaq: { name: 'Nasdaq', symbol: 'NDX', countries: 'US', country: 'US', terms: /\b(nasdaq|wall street|tech stocks|nvidia|semiconductor)\b/i, search: 'Nasdaq market' },
  btc: { name: 'Bitcoin', symbol: 'BTCUSD', countries: 'US', country: 'US', terms: /\b(bitcoin|btc|crypto|cryptocurrency)\b/i, search: 'Bitcoin market' },
  nifty: { name: 'Nifty 50', symbol: 'NIFTY', countries: 'IN,US', country: 'IN', terms: /\b(nifty|sensex|indian equities|indian shares|indian stock market)\b/i, search: 'Nifty 50 India market' },
  sensex: { name: 'Sensex', symbol: 'SENSEX', countries: 'IN,US', country: 'IN', terms: /\b(sensex|nifty|indian equities|indian shares|indian stock market)\b/i, search: 'Sensex India market' },
  banknifty: { name: 'Bank Nifty', symbol: 'BANKNIFTY', countries: 'IN,US', country: 'IN', terms: /\b(bank nifty|banknifty|indian banks|indian banking|psu bank)\b/i, search: 'Bank Nifty India banking' },
  sp500: { name: 'S&P 500', symbol: 'SPX', countries: 'US', country: 'US', terms: /s\s*&\s*p\s*500|\b(wall street|us stocks|stock market)\b/i, search: 'S&P 500 market' },
  eurusd: { name: 'EUR/USD', symbol: 'EURUSD', countries: 'EU,US,DE,FR', country: 'US', terms: /\b(euro|eurozone|eurusd|ecb|european central bank)\b/i, search: 'euro dollar currency market' },
  oil: { name: 'Crude oil', symbol: 'USOIL', countries: 'US,SA,AE', country: 'US', terms: /\b(crude oil|oil prices|brent|wti|opec|oil inventory|oil inventories)\b/i, search: 'crude oil market' },
};
type Article = { title: string; url: string; publisher: string; publishedDate: string };
type Event = {
  id: string; time: string; countryCode: string; currency?: string; name: string; importance: string;
  actual: number | string | null; forecast: number | string | null; previous: number | string | null;
  unit?: string; multiplier?: string; timeMode?: string; sourceUrl?: string; type?: string;
};
type Zone = 'local' | 'Asia/Kolkata' | 'UTC';
const zoneNames: Record<Zone, string> = { local: 'Local time', 'Asia/Kolkata': 'IST', UTC: 'UTC' };
const countries: Record<string, string> = { US: 'United States', IN: 'India', EU: 'Euro area', DE: 'Germany', FR: 'France', SA: 'Saudi Arabia', AE: 'UAE' };

function safeLink(raw?: string) {
  if (!raw) return undefined;
  try { const url = new URL(raw); return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined; } catch { return undefined; }
}
function dateLabel(value: string, zone: Zone, timeMode?: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Time unavailable';
  if (timeMode && timeMode !== 'exact') return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) + ' · Time tentative';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    ...(zone === 'local' ? {} : { timeZone: zone }),
  }).format(date);
}
function countdown(time: string, now: number, mode?: string) {
  if (mode && mode !== 'exact') return '';
  const minutes = Math.ceil((Date.parse(time) - now) / 60000);
  if (minutes <= 0) return '';
  const days = Math.floor(minutes / 1440), hours = Math.floor(minutes % 1440 / 60);
  return days ? days + 'd ' + hours + 'h' : hours ? hours + 'h ' + minutes % 60 + 'm' : minutes + 'm';
}
function valueLabel(value: Event['actual'], event: Event) {
  if (value === null || value === undefined || value === '') return '—';
  const suffix = event.unit === 'percent' ? '%' : event.multiplier === 'thousands' ? 'K' : event.multiplier === 'millions' ? 'M' : event.multiplier === 'billions' ? 'B' : '';
  return String(value) + suffix;
}
function Activity({ feed, interval }: { feed: MarketFeed | null; interval: Timeframe }) {
  const result = useMemo(() => feed ? replayEffectiveness(feed.candles, interval) : null, [feed, interval]);
  const activity = useMemo(() => {
    if (!feed || feed.candles.length < 16) return null;
    const c = feed.candles;
    let range = 0;
    for (let i = c.length - 14; i < c.length; i++) {
      range += Math.max(c[i].high - c[i].low, Math.abs(c[i].high - c[i - 1].close), Math.abs(c[i].low - c[i - 1].close));
    }
    const atr = range / 14;
    const move = feed.liveCandle ? Math.abs(feed.liveCandle.close - c[c.length - 1].close) : Math.abs(c[c.length - 1].close - c[c.length - 2].close);
    return atr > 0 ? { ratio: move / atr, percent: Math.min(100, Math.round(50 * move / atr)) } : null;
  }, [feed]);
  return <div className="grid gap-3 md:grid-cols-2">
    <section className="rounded-xl border border-white/15 bg-ink-2 p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold-bright">Signal effectiveness</p>
      <h3 className="mt-2 font-display text-3xl">{result?.percent != null ? result.percent + '% hit rate' : 'Insufficient history'}</h3>
      {result?.percent != null && <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="meter" aria-label="Historical directional hit rate" aria-valuemin={0} aria-valuemax={100} aria-valuenow={result.percent}>
        <div className="h-full rounded-full bg-gold-bright" style={{ width: result.percent + '%' }} />
      </div>}
      <p className="mt-3 text-sm leading-relaxed text-mist">{result ? `${result.correct} correct of ${result.calls} recent directional calls (up to 100).` : 'Waiting for candle data.'} Historical walk-forward results update with the selected timeframe. Neutral and flat outcomes are excluded. At least 20 scored calls are required to display a rate.</p>
    </section>
    <section className="rounded-xl border border-white/15 bg-ink-2 p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold-bright">Price activity</p>
      <h3 className="mt-2 font-display text-3xl">{activity ? activity.ratio.toFixed(2) + '× average range' : 'Unavailable'}</h3>
      {activity && <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="meter" aria-label="Price movement relative to twice the average range" aria-valuemin={0} aria-valuemax={100} aria-valuenow={activity.percent}>
        <div className="h-full rounded-full bg-sky-400" style={{ width: activity.percent + '%' }} />
      </div>}
      <p className="mt-3 text-sm leading-relaxed text-mist">Latest close-to-close movement versus the 14-candle average true range. This updates with prices and does not establish that a headline caused the move.</p>
    </section>
  </div>;
}

export default function MarketContext({ market, interval, feed }: { market: string; interval: Timeframe; feed: MarketFeed | null }) {
  const info = details[market];
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [events, setEvents] = useState<Event[] | null>(null);
  const [newsError, setNewsError] = useState(false);
  const [calendarError, setCalendarError] = useState(false);
  const [zone, setZone] = useState<Zone>('local');
  const [impact, setImpact] = useState<'high' | 'medium' | 'low'>('high');
  const [view, setView] = useState<'upcoming' | 'recent'>('upcoming');
  const [now, setNow] = useState(Date.now());
  const [refresh, setRefresh] = useState(0);
  const [updated, setUpdated] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let busy = false;
    setArticles(null); setEvents(null); setNewsError(false); setCalendarError(false); setUpdated(null);
    const load = async () => {
      if (busy) return;
      busy = true;
      const stamp = Date.now();
      const from = new Date(stamp - 86400000).toISOString();
      const to = new Date(stamp + 7 * 86400000).toISOString();
      const newsUrl = 'https://biquote.io/api/news/market?' + new URLSearchParams({ symbol: info.symbol, country: info.country, language: 'en', maxResults: '50' });
      const calendarUrl = 'https://biquote.io/api/calendar?' + new URLSearchParams({ from, to, countries: info.countries, importance: 'low', limit: '500' });
      const news = async () => {
        try {
          const response = await fetch(newsUrl, { signal: controller.signal });
          if (!response.ok) throw new Error();
          const data = await response.json() as Article[];
          if (!Array.isArray(data)) throw new Error();
          const relevant = data.filter(a => typeof a.title === 'string' && info.terms.test(a.title) && safeLink(a.url)
            && Date.parse(a.publishedDate) <= stamp + 300000 && Date.parse(a.publishedDate) >= stamp - 14 * 86400000)
            .sort((a, b) => Date.parse(b.publishedDate) - Date.parse(a.publishedDate));
          if (!controller.signal.aborted) { setArticles(relevant.slice(0, 6)); setNewsError(false); setUpdated(stamp); }
        } catch { if (!controller.signal.aborted) setNewsError(true); }
      };
      const calendar = async () => {
        try {
          const response = await fetch(calendarUrl, { signal: controller.signal });
          if (!response.ok) throw new Error();
          const data = await response.json() as Event[];
          if (!Array.isArray(data)) throw new Error();
          if (!controller.signal.aborted) { setEvents(data.filter(e => Number.isFinite(Date.parse(e.time)))); setCalendarError(false); }
        } catch { if (!controller.signal.aborted) setCalendarError(true); }
      };
      await Promise.all([news(), calendar()]);
      busy = false;
    };
    void load();
    const timer = window.setInterval(() => { if (!document.hidden) void load(); }, 120000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [info, refresh]);

  const rank: Record<string, number> = { low: 0, medium: 1, high: 2 };
  const filtered = (events ?? []).filter(e => rank[e.importance] >= rank[impact] && e.type !== 'holiday'
    && (view === 'upcoming' ? Date.parse(e.time) >= now && Date.parse(e.time) <= now + 7 * 86400000 : Date.parse(e.time) < now && Date.parse(e.time) >= now - 86400000))
    .sort((a, b) => view === 'upcoming' ? Date.parse(a.time) - Date.parse(b.time) : Date.parse(b.time) - Date.parse(a.time));
  const control = 'rounded-lg border border-white/15 bg-ink px-3 py-2 text-xs text-bone';
  return <section className="mt-8 space-y-5" aria-label={info.name + ' market context'}>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-gold-bright">Market intelligence</p>
      <h2 className="mt-2 font-display text-4xl">{info.name} briefing</h2></div>
      <button type="button" className={control} onClick={() => setRefresh(v => v + 1)}>Refresh feeds</button>
    </div>
    <Activity feed={feed} interval={interval} />
    <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
      <section className="min-w-0 rounded-2xl border border-white/15 bg-ink-2 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-3xl">Latest headlines</h3>
        </div>
        <p className="mt-1 text-xs text-mist">Relevant titles from the past 14 days · biquote</p>
        {newsError && <p role="status" className="mt-4 text-sm text-mist">Headlines could not be loaded. Try refreshing.</p>}
        {!articles && !newsError && <p className="mt-4 text-sm text-mist">Loading headlines…</p>}
        {articles?.length === 0 && <p className="mt-4 text-sm text-mist">No recent matching headlines in this feed.</p>}
        <ul className="mt-3 divide-y divide-white/10">
          {articles?.map(a => <li key={a.url} className="py-3">
            <a href={safeLink(a.url)} target="_blank" rel="noreferrer" className="font-medium leading-snug text-bone hover:text-gold-bright">{a.title} ↗</a>
            <p className="mt-1 text-xs text-mist">{a.publisher} · {dateLabel(a.publishedDate, zone)}</p>
          </li>)}
        </ul>
        <a className="mt-3 inline-block text-xs text-gold-bright underline underline-offset-4" target="_blank" rel="noreferrer"
          href={'https://news.google.com/search?q=' + encodeURIComponent(info.search)}>Search more headlines ↗</a>
      </section>
      <section className="min-w-0 rounded-2xl border border-white/15 bg-ink-2 p-5">
        <h3 className="font-display text-3xl">Economic calendar</h3>
        <p className="mt-1 text-xs text-mist">Relevant countries · next 7 days and last 24 hours</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(['upcoming', 'recent'] as const).map(v => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
            className={control + (view === v ? ' border-gold-bright text-gold-bright' : '')}>{v === 'upcoming' ? 'Upcoming' : 'Past 24h'}</button>)}
          <select aria-label="Minimum event impact" className={control} value={impact} onChange={e => setImpact(e.target.value as typeof impact)}>
            <option value="high">High impact</option><option value="medium">Medium + high</option><option value="low">All impacts</option>
          </select>
          <select aria-label="Calendar time zone" className={control} value={zone} onChange={e => setZone(e.target.value as Zone)}>
            {(Object.keys(zoneNames) as Zone[]).map(z => <option key={z} value={z}>{zoneNames[z]}</option>)}
          </select>
        </div>
        {calendarError && <p role="status" className="mt-4 text-sm text-mist">Calendar could not be loaded. Try refreshing.</p>}
        {!events && !calendarError && <p className="mt-4 text-sm text-mist">Loading calendar…</p>}
        {events && !filtered.length && <p className="mt-4 text-sm text-mist">No matching events in this window.</p>}
        <ul className="mt-3 max-h-[34rem] divide-y divide-white/10 overflow-y-auto">
          {filtered.slice(0, 30).map(e => <li key={e.id} className="py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={e.importance === 'high' ? 'text-rose-400' : e.importance === 'medium' ? 'text-amber-400' : 'text-mist'}>● {e.importance} impact</span>
              <span className="text-mist">{dateLabel(e.time, zone, e.timeMode)} · {e.countryCode}{view === 'upcoming' && countdown(e.time, now, e.timeMode) && ' · in ' + countdown(e.time, now, e.timeMode)}</span>
            </div>
            <p className="mt-1 font-semibold text-bone">{safeLink(e.sourceUrl) ? <a href={safeLink(e.sourceUrl)} target="_blank" rel="noreferrer" className="hover:text-gold-bright">{e.name} ↗</a> : e.name}</p>
            <p className="mt-1 text-xs text-mist">{countries[e.countryCode] ?? e.countryCode} · Actual {valueLabel(e.actual, e)} · Forecast {valueLabel(e.forecast, e)} · Previous {valueLabel(e.previous, e)}</p>
          </li>)}
        </ul>
        {filtered.length > 30 && <p className="mt-2 text-xs text-mist">Showing the first 30 matching events. Narrow the impact filter to see fewer.</p>}
      </section>
    </div>
    <p className="text-xs text-mist">{updated ? 'Headlines checked ' + dateLabel(new Date(updated).toISOString(), zone) + ' · ' : ''}Feeds refresh every two minutes while visible. Event times and forecasts may change. <a className="underline" href="https://api.biquote.io/docs/" target="_blank" rel="noreferrer">Data source ↗</a></p>
  </section>;
}
