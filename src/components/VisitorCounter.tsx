import { useEffect, useState } from 'react';

const endpoint = 'https://masum-portfolio-visitor-counter.masumkaji.workers.dev';
const sessionKey = 'masum-portfolio-visit-counted';
type Counter = {
  initialCount: number;
  startingCount: number;
  visitsToday: number;
  secondsToReset: number;
};

async function requestCounter(visit: boolean): Promise<Counter> {
  const response = await fetch(visit ? `${endpoint}/visit` : `${endpoint}/count`, {
    method: visit ? 'POST' : 'GET', cache: 'no-store',
  });
  if (!response.ok) throw new Error('Counter request failed');
  const value: Counter = await response.json();
  if (![value.initialCount, value.startingCount, value.visitsToday, value.secondsToReset]
    .every(n => Number.isSafeInteger(n) && n >= 0) || value.secondsToReset > 86_400) {
    throw new Error('Invalid counter response');
  }
  return value;
}

let pendingVisit: Promise<Counter> | undefined;
function countSession() {
  try {
    if (sessionStorage.getItem(sessionKey) === '1') return requestCounter(false);
  } catch { /* Storage may be disabled. */ }
  // Multiple mounts must share the same registration while it is in flight.
  pendingVisit ??= requestCounter(true).then(result => {
    try { sessionStorage.setItem(sessionKey, '1'); } catch { /* Storage may be disabled. */ }
    return result;
  }).finally(() => { pendingVisit = undefined; });
  return pendingVisit;
}

export default function VisitorCounter() {
  const [count, setCount] = useState<Counter | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    let active = true;

    let loading = false;
    let timer: ReturnType<typeof setTimeout>;
    async function loadCount(register = false) {
      if (loading) return;
      loading = true;
      clearTimeout(timer);
      try {
        const result = await (register ? countSession() : requestCounter(false));
        if (!active) return;
        setCount(result);
        setAvailable(true);
        timer = setTimeout(() => void loadCount(), result.secondsToReset * 1000 + 50);
      } catch {
        if (!active) return;
        setCount(null);
        setAvailable(false);
        timer = setTimeout(() => void loadCount(), 60_000);
      } finally {
        loading = false;
      }
    }

    function onVisible() {
      if (document.visibilityState === 'visible') void loadCount();
    }
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    void loadCount(true);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, []);

  return (
    <details className="mx-auto mt-8 w-fit rounded-2xl border border-white/10 bg-white/[0.035] text-left">
      <summary className="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-gold-bright">
        <span aria-hidden="true" className="relative flex h-2.5 w-2.5 shrink-0">
          {available && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-bright/60" />}
          <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${available ? 'bg-gold-bright' : 'bg-smoke'}`} />
        </span>
        <span aria-live="polite" aria-atomic="true" className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist sm:text-[11px]">
          {count !== null ? (
            <>Lifetime visits <span className="ml-1.5 font-mono text-sm font-bold tabular-nums text-gold-bright">{(count.startingCount + count.visitsToday).toLocaleString()}</span></>
          ) : available ? 'Loading visit count…' : 'Visit count unavailable'}
        </span>
        <span aria-hidden="true" className="text-xs text-mist">ⓘ</span>
      </summary>
      {count && <div className="space-y-1 border-t border-white/10 px-4 py-2.5 text-xs text-mist">
        <p>At midnight (IST) <strong className="text-bone">{count.startingCount.toLocaleString()}</strong></p>
        <p>Visits today <strong className="text-bone">{count.visitsToday.toLocaleString()}</strong></p>
        <p className="pt-1">Includes the original starting count of {count.initialCount.toLocaleString()}.</p>
      </div>}
    </details>
  );
}
