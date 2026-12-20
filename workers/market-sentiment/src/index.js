// Kraken for Bitcoin,
// and optional Twelve Data coverage for exchange indices.
const markets = {
  xau: { twelve: 'XAU/USD' },
  nasdaq: { twelve: 'NDX' },
  btc: { twelve: 'BTC/USD' },
  nifty: { twelve: 'NIFTY' },
  sensex: { twelve: 'SENSEX' }, banknifty: { twelve: 'BANKNIFTY' },
  sp500: { twelve: 'SPX' },
  eurusd: { twelve: 'EUR/USD' },
  oil: { twelve: 'WTI/USD' },
};
const periods = {
  '1m': ['1min', 1], '5m': ['5min', 5], '15m': ['15min', 15],
  '30m': ['30min', 30], '1h': ['1h', 60], '4h': ['4h', 240],
  '1d': ['1day', 1440], '1w': ['1week', 10080], '1mo': ['1month', 1440],
};
const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
const valid = c => [c.time, c.open, c.high, c.low, c.close].every(Number.isFinite) && c.close > 0;
function calendarBars(rows, timeframe) {
  const groups = [];
  for (const row of rows) {
    const date = new Date(row.time * 1000);
    const day = Math.floor(row.time / 86400);
    const key = timeframe === '1mo' ? date.getUTCFullYear() * 12 + date.getUTCMonth() : Math.floor((day + 3) / 7);
    let last = groups[groups.length - 1];
    if (!last || last.key !== key) { last = { ...row, key }; groups.push(last); }
    else { last.high = Math.max(last.high, row.high); last.low = Math.min(last.low, row.low); last.close = row.close; }
  }
  // First and last periods may be incomplete.
  return groups.slice(1, -1).map(({ time, open, high, low, close }) => ({ time, open, high, low, close }));
}
async function twelveData(symbol, interval, key) {
  const url = new URL('https://api.twelvedata.com/time_series');
  url.search = new URLSearchParams({ symbol, interval, outputsize: '500', timezone: 'UTC', apikey: key });
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok || !Array.isArray(data.values)) throw new Error('Feed unavailable');
  return data.values.map(v => ({
    time: Date.parse(v.datetime.replace(' ', 'T') + 'Z') / 1000,
    open: Number(v.open), high: Number(v.high), low: Number(v.low), close: Number(v.close),
  })).filter(valid).sort((a, b) => a.time - b.time).slice(0, -1);
}
async function krakenData(timeframe, minutes) {
  const url = new URL('https://api.kraken.com/0/public/OHLC');
  url.search = new URLSearchParams({ pair: 'XBTUSD', interval: String(minutes) });
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok || data.error?.length || !data.result) throw new Error('Feed unavailable');
  const rows = Object.values(data.result).find(Array.isArray);
  if (!rows) throw new Error('Feed unavailable');
  const all = rows.map(r => ({ time: Number(r[0]), open: Number(r[1]), high: Number(r[2]), low: Number(r[3]), close: Number(r[4]) })).filter(valid);
  const liveCandle = timeframe === '1mo' ? undefined : all[all.length - 1];
  const closed = all.slice(0, -1);
  return { candles: timeframe === '1mo' ? calendarBars(closed, timeframe) : closed, liveCandle };
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.pathname !== '/candles') return reply({ error: 'Not found' }, 404);
    const market = url.searchParams.get('market');
    const timeframe = url.searchParams.get('interval');
    if (!Object.hasOwn(markets, market ?? '') || !Object.hasOwn(periods, timeframe ?? '')) return reply({ error: 'Unknown market or timeframe' }, 400);
    const instrument = markets[market];
    const period = periods[timeframe];
    if (env.TWELVE_DATA_API_KEY) {
      try {
        const symbol = env['SYMBOL_' + market.toUpperCase()] || instrument.twelve;
        const candles = await twelveData(symbol, period[0], env.TWELVE_DATA_API_KEY);
        if (candles.length) return reply({ candles, source: 'Twelve Data', instrument: symbol });
      } catch { /* Try a public feed if available. */ }
    }
    if (market === 'btc') {
      try {
        const { candles, liveCandle } = await krakenData(timeframe, period[1]);
        if (candles.length) return reply({ candles, liveCandle, source: 'Kraken', instrument: 'BTC/USD' });
      } catch { /* Report unavailable data below. */ }
    }
    return reply({ error: 'No current feed is available for this instrument or timeframe.' }, 503);
  },
};

