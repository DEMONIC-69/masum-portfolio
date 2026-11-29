import { useEffect, useState } from 'react';

const endpoint = 'https://masum-portfolio-visitor-counter.masumkaji.workers.dev';
const sessionKey = 'masum-portfolio-visit-counted';
const startingCount = 413;

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCount() {
      try {
        let countedThisSession = false;
        try {
          countedThisSession = sessionStorage.getItem(sessionKey) === '1';
        } catch {
          // Count this page visit when browser storage is unavailable.
        }

        const response = countedThisSession
          ? await fetch(`${endpoint}/count`, { cache: 'no-store' })
          : await fetch(`${endpoint}/visit`, { method: 'POST', cache: 'no-store' });

        if (!response.ok) throw new Error('Counter request failed');
        const result = (await response.json()) as { total?: number };
        if (typeof result.total !== 'number' || !Number.isFinite(result.total)) {
          throw new Error('Counter returned an invalid total');
        }

        if (!countedThisSession) {
          try {
            sessionStorage.setItem(sessionKey, '1');
          } catch {
            // The counter still works; a later page load may count again.
          }
        }

        if (active) setCount(result.total);
      } catch {
        if (active) setAvailable(false);
      }
    }

    void loadCount();
    return () => {
      active = false;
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
            <>Site visit counter <span className="ml-1.5 font-mono text-sm font-bold tabular-nums text-gold-bright">{(startingCount + count).toLocaleString()}</span></>
          ) : available ? 'Loading visit count…' : 'Visit count unavailable'}
        </span>
        <span aria-hidden="true" className="text-xs text-mist">ⓘ</span>
      </summary>
      <p className="border-t border-white/10 px-4 py-2.5 text-xs text-mist">
        Starting count {startingCount}{count !== null && <> · Tracked visits {count.toLocaleString()}</>}
      </p>
    </details>
  );
}
