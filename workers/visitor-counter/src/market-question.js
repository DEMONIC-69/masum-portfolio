const DAY = 86_400_000;
const IST = 330 * 60_000;
const FIRST_MONDAY = Date.parse('2026-11-30T00:00:00Z');
const WEEK = 7 * DAY;
const CURRENCIES = ['USD', 'EUR', 'GBP'];
const CHOICES = ['higher', 'lower', 'flat'];
const RECEIPT = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const dayKey = time => new Date(time).toISOString().slice(0, 10);

export function roundFor(requestedWeek, now) {
  // The next Monday's poll opens at midnight IST on Saturday.
  const current = FIRST_MONDAY + Math.floor((now + IST + 2 * DAY - FIRST_MONDAY) / WEEK) * WEEK;
  const monday = requestedWeek === null ? current : Date.parse(requestedWeek + 'T00:00:00Z');
  if (!Number.isFinite(monday) || monday < FIRST_MONDAY || monday > current ||
      (monday - FIRST_MONDAY) % WEEK !== 0 || (requestedWeek !== null && dayKey(monday) !== requestedWeek)) return null;
  return {
    week: dayKey(monday), currentWeek: dayKey(current),
    previousWeek: monday > FIRST_MONDAY ? dayKey(monday - WEEK) : null,
    currency: CURRENCIES[((monday - FIRST_MONDAY) / WEEK) % CURRENCIES.length],
    closesAt: new Date(monday + 3 * DAY + 18 * 3_600_000 - IST).toISOString(),
    revealsAt: new Date(monday + 4 * DAY + 22 * 3_600_000 - IST).toISOString(),
  };
}

async function voterKey(week, receipt) {
  if (!RECEIPT.test(receipt ?? '')) return null;
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(week + '/' + receipt.toLowerCase()));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

function tallyQueries(db, week, voter) {
  return [
    db.prepare('SELECT choice, COUNT(*) AS n FROM weekly_market_votes WHERE week = ? GROUP BY choice').bind(week),
    db.prepare('SELECT choice FROM weekly_market_votes WHERE week = ? AND voter = ?').bind(week, voter),
  ];
}

function tally([counts, ballot]) {
  const votes = { higher: 0, lower: 0, flat: 0 };
  for (const { choice, n } of counts.results) votes[choice] = n;
  return { votes, yourVote: ballot.results[0]?.choice ?? null };
}

async function loadRates(round, monday) {
  // ECB data-only CSV contains unquoted codes, ISO dates and numeric rates.
  const series = round.currency === 'EUR' ? 'INR' : 'INR+' + round.currency;
  const url = new URL('https://data-api.ecb.europa.eu/service/data/EXR/D.' + series + '.EUR.SP00.A');
  url.search = new URLSearchParams({
    startPeriod: dayKey(monday - WEEK), endPeriod: dayKey(monday + 11 * DAY),
    format: 'csvdata', detail: 'dataonly',
  }).toString();
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6500),
    cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 600, '400-599': 0 } },
  });
  if (!response.ok) throw new Error('ECB rates unavailable');
  const [header, ...lines] = (await response.text()).trim().split(/\r*\n/);
  const fields = header.trim().split(',');
  const [currency, date, value] = ['CURRENCY', 'TIME_PERIOD', 'OBS_VALUE'].map(name => fields.indexOf(name));
  if ([currency, date, value].includes(-1)) throw new Error('Unrecognised ECB data');
  const prices = new Map();
  for (const line of lines) {
    const cells = line.trim().split(',');
    const price = Number(cells[value]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cells[date]) || !Number.isFinite(price) || price <= 0) continue;
    const rates = prices.get(cells[date]) ?? {};
    rates[cells[currency]] = price;
    prices.set(cells[date], rates);
  }
  return [...prices].sort(([a], [b]) => a.localeCompare(b)).flatMap(([day, rates]) => {
    const divisor = round.currency === 'EUR' ? 1 : rates[round.currency];
    return rates.INR && divisor ? [{ day, paise: Math.round(100 * rates.INR / divisor) }] : [];
  });
}

function finalRate(rates, monday) {
  const friday = dayKey(monday + 4 * DAY);
  // A later observation confirms that an absent Friday was skipped by the publisher.
  if (!rates.some(rate => rate.day >= friday)) return undefined;
  return rates.filter(rate => rate.day >= dayKey(monday) && rate.day <= friday).at(-1) ?? null;
}

async function marketRates(db, round, now) {
  const stored = await db.prepare('SELECT * FROM weekly_market_results WHERE week = ?').bind(round.week).first();
  const fromStored = row => ({
    baseline: { day: row.start_day, paise: row.start_paise },
    finish: { day: row.end_day, paise: row.end_paise },
  });
  if (stored) return fromStored(stored);
  const monday = Date.parse(round.week + 'T00:00:00Z');
  let rates;
  try { rates = await loadRates(round, monday); }
  catch { return { baseline: null, finish: null }; }
  const baseline = finalRate(rates, monday - WEEK);
  const canReveal = now >= Date.parse(round.revealsAt);
  const finish = canReveal ? finalRate(rates, monday) : undefined;
  if (baseline && finish) {
    const [, saved] = await db.batch([
      db.prepare('INSERT INTO weekly_market_results VALUES (?, ?, ?, ?, ?) ON CONFLICT(week) DO NOTHING')
        .bind(round.week, baseline.day, baseline.paise, finish.day, finish.paise),
      db.prepare('SELECT * FROM weekly_market_results WHERE week = ?').bind(round.week),
    ]);
    return fromStored(saved.results[0]);
  }
  return { baseline: baseline ?? null, finish: null, unscored: canReveal && (baseline === null || finish === null) };
}

export async function marketQuestion(request, env, now = Date.now()) {
  const url = new URL(request.url);
  const vote = url.pathname === '/market-question/vote' && request.method === 'POST';
  const read = url.pathname === '/market-question' && request.method === 'GET';
  if (!vote && !read) return [{ error: 'Unknown endpoint.' }, 404];
  const requestedWeek = url.searchParams.get('week');
  const round = roundFor(requestedWeek, now);
  if (!round || (vote && !requestedWeek)) return [{ error: 'This round is unavailable.' }, 404];
  const voter = await voterKey(round.week, request.headers.get('X-Market-Ballot'));
  const db = env.DB;
  const queries = tallyQueries(db, round.week, voter);
  if (vote) {
    if (!voter) return [{ error: 'A valid ballot is required.' }, 400];
    if (now >= Date.parse(round.closesAt)) return [{ error: 'Voting has closed for this round.' }, 409];
    if (!request.headers.get('Content-Type')?.includes('application/json')) return [{ error: 'Use a JSON ballot.' }, 415];
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip && !(await env.MARKET_VOTE_LIMIT.limit({ key: ip })).success) return [{ error: 'Please try again in a minute.' }, 429];
    const body = await request.json().catch(() => null);
    if (!CHOICES.includes(body?.choice)) return [{ error: 'Choose one of the three answers.' }, 400];
    const insert = db.prepare(`INSERT INTO weekly_market_votes (week, voter, choice)
      SELECT ?, ?, ? WHERE unixepoch('now') < ? ON CONFLICT(week, voter) DO NOTHING`)
      .bind(round.week, voter, body.choice, Date.parse(round.closesAt) / 1000);
    const [, ...results] = await db.batch([insert, ...queries]);
    const snapshot = tally(results);
    return snapshot.yourVote ? [snapshot, 200] : [{ error: 'Voting has closed for this round.' }, 409];
  }
  const [results, rates] = await Promise.all([db.batch(queries), marketRates(db, round, now)]);
  const phase = rates.finish ? 'settled' : rates.unscored ? 'unscored' :
    now < Date.parse(round.closesAt) ? 'open' : now < Date.parse(round.revealsAt) ? 'closed' : 'pending';
  return [{ ...round, ...tally(results), baseline: rates.baseline, finish: rates.finish, phase }, 200];
}
