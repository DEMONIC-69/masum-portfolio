import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../src/index.js';

test('midnight IST banks visits once, including when several days pass without traffic', async () => {
  const db = new DatabaseSync(':memory:');
  let utcNow = '2026-11-29 18:29:59';
  db.function('test_now', () => utcNow);
  const timed = sql => sql.replaceAll("'now'", 'test_now()');
  const migration = name => readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8');
  try {
    db.exec(migration('0001_create_site_visits.sql'));
    db.exec('UPDATE site_visits SET total = 14');
    db.exec(timed(migration('0002_daily_opening_counts.sql')));
    db.exec("INSERT INTO visit_day_openings VALUES ('2026-11-29', 6)");
    const DB = {
      prepare(sql) {
        const stmt = db.prepare(timed(sql));
        return { first: () => stmt.get(), all: () => stmt.all() };
      },
      batch(statements) {
        db.exec('BEGIN');
        const results = statements.map(s => ({ results: s.all() }));
        db.exec('COMMIT');
        return results;
      },
    };
    async function counter(visit = false) {
      const request = new Request('https://counter.test/' + (visit ? 'visit' : 'count'), {
        method: visit ? 'POST' : 'GET', headers: { Origin: 'https://masumkaji.tech' },
      });
      return (await worker.fetch(request, { DB })).json();
    }
    assert.deepEqual(await counter(), {
      total: 14, initialCount: 413, startingCount: 419, visitsToday: 8, secondsToReset: 1,
    });
    assert.equal((await counter(true)).visitsToday, 9);
    utcNow = '2026-11-29 18:30:00';
    assert.deepEqual(await counter(), {
      total: 15, initialCount: 413, startingCount: 428, visitsToday: 0, secondsToReset: 86400,
    });
    assert.equal((await counter(true)).visitsToday, 1);
    assert.equal((await counter(true)).visitsToday, 2);
    assert.equal((await counter()).startingCount, 428);
    utcNow = '2026-12-03 18:30:00';
    assert.equal((await counter()).visitsToday, 0);
    assert.deepEqual(await counter(true), {
      total: 18, initialCount: 413, startingCount: 430, visitsToday: 1, secondsToReset: 86400,
    });
  } finally {
    db.close();
  }
});
