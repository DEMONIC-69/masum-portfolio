import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { marketQuestion, roundFor } from '../src/market-question.js';

const week = '2026-11-30';
const opens = Date.parse('2026-11-27T18:30:00Z');
const closes = Date.parse('2026-12-03T12:30:00Z');
const reveals = Date.parse('2026-12-04T16:30:00Z');
const ballot = '4eca9013-ab20-4caa-9ddd-99ca4c1bc84e';

test('round dates, archive bounds, and weekly currency rotation follow IST', () => {
  assert.equal(roundFor(null, opens - 1), null);
  const first = roundFor(null, opens);
  assert.deepEqual([first.week, first.currency, first.previousWeek], [week, 'USD', null]);
  assert.equal(Date.parse(first.closesAt), closes);
  assert.equal(Date.parse(first.revealsAt), reveals);
  const next = roundFor(null, opens + 7 * 86400000);
  assert.deepEqual([next.week, next.currency, next.previousWeek], ['2026-12-07', 'EUR', week]);
  assert.equal(roundFor(week, opens + 7 * 86400000).currentWeek, next.week);
  for (const id of ['2026-11-23', '2026-12-07', '2026-12-01', '2026-11-31', '', 'words']) assert.equal(roundFor(id, opens), null);
});

test('ballots persist once per round and confirmed weekly rates settle once', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../migrations/0003_weekly_market.sql', import.meta.url), 'utf8'));
  let now = opens;
  db.function('test_now', () => Math.floor(now / 1000));
  const DB = {
    prepare(sql) {
      const statement = db.prepare(sql.replaceAll("unixepoch('now')", 'test_now()'));
      const query = args => ({ first: () => statement.get(...args), all: () => statement.all(...args) });
      return { bind: (...args) => query(args) };
    },
    batch(statements) {
      db.exec('BEGIN');
      try { const results = statements.map(s => ({ results: s.all() })); db.exec('COMMIT'); return results; }
      catch (error) { db.exec('ROLLBACK'); throw error; }
    },
  };
  let rows = 'CURRENCY,TIME_PERIOD,OBS_VALUE\nINR,2026-11-27,100\nUSD,2026-11-27,1.25';
  const source = t.mock.method(globalThis, 'fetch', async () => new Response(rows));
  async function call(method, choice, token = ballot, queryWeek = week) {
    const url = 'https://poll.test/market-question' + (method === 'POST' ? '/vote' : '') + '?week=' + queryWeek;
    const req = new Request(url, {method, headers: {'X-Market-Ballot':token, 'Content-Type':'application/json'},
      body: method === 'POST' ? JSON.stringify({choice}) : undefined});
    return marketQuestion(req, { DB }, now);
  }
  let [round] = await call('GET');
  assert.deepEqual(round.baseline, {day:'2026-11-27',paise:8000});
  assert.equal(round.phase,'open');
  assert.deepEqual(round.votes,{higher:0,lower:0,flat:0});
  assert.equal((await call('POST','other'))[1],400);
  assert.equal((await call('POST','higher','invalid'))[1],400);
  const [vote] = await call('POST','higher');
  assert.equal(vote.yourVote,'higher');
  assert.deepEqual((await call('POST','lower'))[0],vote);
  assert.equal((await call('GET'))[0].yourVote,'higher');
  const another = '0ec25be4-155b-4355-a131-af0d02ee0821';
  await call('POST','lower',another);
  now = closes;
  assert.equal((await call('POST','flat',crypto.randomUUID()))[1],409);
  [round] = await call('GET');
  assert.deepEqual(round.votes,{higher:1,lower:1,flat:0});
  assert.equal(round.phase,'closed');
  rows += '\nINR,2026-12-03,101.5\nUSD,2026-12-03,1.25';
  now = reveals;
  assert.equal((await call('GET'))[0].phase,'pending');
  // If Friday is missing we only use Thursday once the provider publishes a later date.
  now = opens + 10 * 86400000;
  rows += '\nINR,2026-12-07,102.2\nUSD,2026-12-07,1.26';
  [round] = await call('GET');
  assert.equal(round.phase,'settled');
  assert.deepEqual(round.finish,{day:'2026-12-03',paise:8120});
  const reads = source.mock.callCount();
  rows = '';
  assert.deepEqual((await call('GET'))[0],round);
  assert.equal(source.mock.callCount(),reads);
  const [nextVote] = await call('POST','flat',ballot,'2026-12-07');
  assert.deepEqual(nextVote,{yourVote:'flat',votes:{higher:0,lower:0,flat:1}});
});
