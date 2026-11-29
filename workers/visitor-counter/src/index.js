import { marketQuestion } from './market-question.js';

const SITE_ORIGINS = new Set([
  'https://masumkaji.tech',
  'https://www.masumkaji.tech',
]);

const INITIAL_COUNT = 413;
// On days with no visits yet, the current total is still the midnight total.
const READ_COUNTER = `
  WITH clock AS (SELECT date('now', '+330 minutes') AS ist_day)
  SELECT total, COALESCE(tracked_at_midnight, total) AS opening,
         unixepoch(ist_day, '+1 day', '-330 minutes') - unixepoch('now') AS secondsToReset
  FROM site_visits CROSS JOIN clock LEFT JOIN visit_day_openings USING (ist_day)
  WHERE site_visits.id = 1
`;

function corsHeaders(origin) {
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Market-Ballot',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  });

  if (SITE_ORIGINS.has(origin)) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}

function json(data, status, headers) {
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(data), { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') ?? '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (!SITE_ORIGINS.has(origin)) {
      return json({ error: 'Origin not allowed' }, 403, headers);
    }

    if (url.pathname === '/market-question' || url.pathname === '/market-question/vote') {
      try {
        const [body, status] = await marketQuestion(request, env);
        return json(body, status, headers);
      } catch {
        return json({ error: 'Voting service is temporarily unavailable.' }, 503, headers);
      }
    }

    const visit = url.pathname === '/visit' && request.method === 'POST';
    if (!visit && !(url.pathname === '/count' && request.method === 'GET')) {
      return json({ error: 'Not found' }, 404, headers);
    }

    const read = env.DB.prepare(READ_COUNTER);
    let row;
    if (visit) {
      const increment = env.DB.prepare('UPDATE site_visits SET total = total + 1 WHERE id = 1');
      const [, snapshot] = await env.DB.batch([increment, read]);
      row = snapshot.results[0];
    } else {
      row = await read.first();
    }
    return json({
      total: row.total, // Unseeded total used by older versions of the homepage.
      initialCount: INITIAL_COUNT,
      startingCount: INITIAL_COUNT + row.opening,
      visitsToday: row.total - row.opening,
      secondsToReset: row.secondsToReset,
    }, 200, headers);
  },
};
