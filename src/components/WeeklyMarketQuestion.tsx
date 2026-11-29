import { useEffect, useRef, useState } from 'react';
import settings from '../data/weeklyMarket.json';

const choices = { higher: 'Higher', lower: 'Lower', flat: 'Unchanged' } as const;
const currencies = { USD: 'US dollar', EUR: 'euro', GBP: 'British pound' } as const;
type Choice = keyof typeof choices;
type Rate = { day: string; paise: number };
type Ballot = { votes: Record<Choice, number>; yourVote: Choice | null };
type Round = Ballot & {
  week: string; currentWeek: string; previousWeek: string | null; currency: keyof typeof currencies;
  closesAt: string; revealsAt: string; phase: 'open' | 'closed' | 'pending' | 'settled' | 'unscored';
  baseline: Rate | null; finish: Rate | null;
};

const dayFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const deadlineFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const price = (paise: number) => '₹' + (paise / 100).toFixed(2);
const day = (date: string) => dayFormat.format(new Date(date));
const deadline = (date: string) => deadlineFormat.format(new Date(date)) + ' IST';
const roundLink = (week: string) => settings.path + '?week=' + encodeURIComponent(week);
const ecb = 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html';
const linkClass = 'font-semibold text-gold-bright underline decoration-gold/45 underline-offset-4 hover:text-bone';
const entries = Object.entries(choices) as [Choice, string][];

let sessionReceipt: string | undefined;
function receipt() {
  const key = 'weekly-market-ballot';
  sessionReceipt ??= crypto.randomUUID();
  try {
    const stored = localStorage.getItem(key);
    if (stored && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(stored)) return stored;
    localStorage.setItem(key, sessionReceipt);
  } catch { /* Keep the ballot available for the current page if storage is disabled. */ }
  return sessionReceipt;
}

function VotePanel({ round, result, onVote, refresh }: { round: Round; result: Choice | null; onVote: (value: Ballot) => void; refresh: () => void }) {
  const [selected, setSelected] = useState<Choice | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const total = Object.values(round.votes).reduce((a, b) => a + b, 0);
  const open = round.phase === 'open' && Date.now() < Date.parse(round.closesAt);
  const showTally = !!round.yourVote || !open;
  async function vote() {
    if (!selected || sending || !open) return;
    setSending(true);
    setError('');
    try {
      const response = await fetch(settings.endpoint + '/vote?week=' + round.week, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Market-Ballot': receipt() },
        body: JSON.stringify({ choice: selected }), signal: AbortSignal.timeout(15000),
      });
      if (response.status === 409) { refresh(); throw new Error('Voting has closed for this round.'); }
      if (response.status === 429) throw new Error('Please wait a minute before trying again.');
      if (!response.ok) throw new Error();
      onVote(await response.json() as Ballot);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : '';
      setError(message.startsWith('Voting has') || message.startsWith('Please wait') ? message : 'Your vote could not be confirmed. Try again to check or record it.');
    } finally { setSending(false); }
  }
  return <section className="rounded-2xl border border-gold/35 bg-ink-2 p-5 sm:p-7" aria-labelledby="ballot-heading">
    <h3 id="ballot-heading" className="font-display text-3xl tracking-wide">{showTally ? 'Results by answer' : 'Make your call'}</h3>
    {showTally ? <>
      <p className="mt-2 text-sm text-mist" aria-live="polite">{round.yourVote ? 'Your vote: ' + choices[round.yourVote] + ' · ' : ''}{total.toLocaleString('en-IN')} reader {total === 1 ? 'vote' : 'votes'}</p>
      {total > 0 && <ul className="mt-6 space-y-4">{entries.map(([value, label]) => {
        const percent = Math.round(100 * round.votes[value] / total);
        return <li key={value}>
          <div className="mb-1.5 flex justify-between gap-3 text-sm"><span>{label}</span><span className="tabular-nums text-mist">{round.votes[value].toLocaleString('en-IN')} · {percent}%</span></div>
          <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gold-bright" style={{ width: percent + '%' }} /></div>
        </li>;
      })}</ul>}
    </> : <form onSubmit={event => { event.preventDefault(); void vote(); }}>
      <fieldset disabled={sending} className="mt-4 space-y-2">
        <legend className="sr-only">Choose the direction of the rupee price</legend>
        {entries.map(([value, label]) => <label key={value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-white/15 px-4 text-sm hover:border-gold/65 has-checked:border-gold-bright has-checked:bg-gold/10">
          <input type="radio" className="accent-[#d9b46a]" name="prediction" value={value} checked={selected === value} onChange={() => setSelected(value)} />{label}
        </label>)}
      </fieldset>
      <button type="submit" disabled={!selected || sending} className="mt-4 min-h-11 w-full rounded-lg bg-gold-bright px-5 font-semibold text-ink disabled:opacity-45">{sending ? 'Saving vote…' : 'Cast my vote'}</button>
      <p className="mt-3 text-xs text-mist">One vote per browser per round. Voting reveals the reader split.</p>
    </form>}
    {error && <p role="alert" className="mt-3 text-sm text-bone">{error}</p>}
    <div className="mt-5 border-t border-white/10 pt-4">
      {result && round.yourVote && <p className="mb-2 text-sm text-bone">
        {round.yourVote === result
          ? `You correctly picked ${choices[result]}.`
          : `You chose ${choices[round.yourVote]}. The official result was ${choices[result]}.`}
      </p>}
      {round.yourVote && (round.phase === 'open' || round.phase === 'closed') && <p className="mb-2 text-sm text-mist">
        Check your answer here from {deadline(round.revealsAt)}.
      </p>}
      <a href="/newsletter/#subscribe" className={linkClass + ' inline-flex min-h-11 items-center text-sm'}>Get Market Notes by email <span aria-hidden="true" className="ml-1">→</span></a>
    </div>
  </section>;
}

function RoundDetails({ round, onVote, refresh }: { round: Round; onVote: (value: Ballot) => void; refresh: () => void }) {
  const [share, setShare] = useState<'ready' | 'copied' | 'manual'>('ready');
  const name = currencies[round.currency];
  const delta = round.finish && round.baseline ? round.finish.paise - round.baseline.paise : null;
  const result = delta === null ? null : delta > 0 ? 'higher' : delta < 0 ? 'lower' : 'flat';
  const permalink = new URL(roundLink(round.week), 'https://masumkaji.tech').href;
  const roundStatus = { open: 'Voting open', closed: 'Voting closed', pending: 'Awaiting official rates', settled: 'Result published', unscored: 'Round unscored' }[round.phase];

  async function copy() {
    try { await navigator.clipboard.writeText(permalink); setShare('copied'); }
    catch { setShare('manual'); }
  }
  return <>
    <div className="mt-6 grid overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#1d1b15] via-ink-2 to-ink sm:mt-9 lg:grid-cols-[1.35fr_1fr]">
      <section className="min-w-0 p-5 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[.14em] text-gold-bright">Week of {day(round.week)} · {round.currency}/INR</p>
        <h2 className="mt-5 max-w-xl font-serif text-[clamp(2.3rem,5vw,3.65rem)] leading-[1.04]">Will the {name} cost more or fewer rupees by Friday?</h2>
        {round.baseline && <p className="mt-6 border-l-2 border-gold/70 pl-4 text-sm text-mist">Starting rate on {day(round.baseline.day)}<br /><strong className="mt-1 inline-block text-2xl tabular-nums text-bone">{price(round.baseline.paise)}</strong> per {name}</p>}
      </section>
      <div className="min-w-0 p-4 pt-0 sm:p-6 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center"><p className="mb-2 text-xs font-semibold tracking-wide text-gold-bright">{roundStatus}</p>
        <VotePanel round={round} result={result} onVote={onVote} refresh={refresh} />
      </div>
      <div className="px-5 pb-5 sm:px-8 sm:pb-8 lg:col-start-1 lg:row-start-2">
        <p className="text-sm leading-relaxed text-mist">Compare this week’s final published reference rate with last week’s, rounded to the nearest paisa.</p>
        <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-mist">Voting closes</dt><dd>{deadline(round.closesAt)}</dd></div>
          <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-mist">Result check</dt><dd>{deadline(round.revealsAt)}</dd></div>
        </dl>
      </div>
    </div>
    {result && round.baseline && round.finish && <section className="mt-6 rounded-xl border border-gold/35 bg-ink-2 p-5 sm:p-7">
      <p className="text-xs uppercase tracking-widest text-gold-bright">Market Notes · Result</p>
      <h3 className="mt-2 font-display text-4xl">{choices[result]}</h3>
      <p className="mt-3 leading-relaxed text-bone">One {name} cost {price(round.baseline.paise)} on {day(round.baseline.day)} and {price(round.finish.paise)} on {day(round.finish.day)}. {result === 'flat' ? 'The two rates matched to the nearest paisa.' : 'The rupee ' + (result === 'higher' ? 'weakened' : 'strengthened') + ' against the ' + name + ' over the week.'}</p>
      <a href={ecb} className={linkClass + ' mt-3 inline-block text-sm'}>ECB reference rates ↗</a>
    </section>}
    {round.phase === 'pending' && <p className="mt-5 text-sm text-mist">Voting is closed. The result will appear once the ECB data confirm the final rate.</p>}
    {round.phase === 'unscored' && <p className="mt-5 text-sm text-mist">This round is unscored because one of the two weeks has no published reference rate.</p>}
    <nav aria-label="Round links" className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
      <button type="button" onClick={() => void copy()} className={linkClass}>{share === 'copied' ? 'Round link copied' : 'Copy round link'}</button>
      {round.previousWeek && <a href={roundLink(round.previousWeek)} className={linkClass}>Previous round</a>}
      {round.week !== round.currentWeek && <a href={settings.path} className={linkClass}>Current round</a>}
    </nav>
    {share === 'manual' && <label className="mt-3 block text-xs text-mist">Copy this round’s link<input readOnly value={permalink} onFocus={e => e.currentTarget.select()} className="mt-1 block w-full rounded border border-white/20 bg-ink-2 p-2 text-sm text-bone" /></label>}
  </>;
}

export default function WeeklyMarketQuestion() {
  const [round, setRound] = useState<Round | null>(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const version = useRef(0);
  const refresh = () => setReload(n => n + 1);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('week');
    const url = new URL(settings.endpoint);
    if (requested !== null) url.searchParams.set('week', requested);
    const controller = new AbortController();
    async function read() {
      const id = ++version.current;
      try {
        const response = await fetch(url, { headers: { 'X-Market-Ballot': receipt() }, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) });
        if (!response.ok) throw new Error(response.status === 404 ? 'This round is unavailable.' : 'The voting service could not be reached.');
        const value = await response.json() as Round;
        if (id === version.current) { setRound(value); setError(''); }
      } catch (failure) {
        if (id === version.current && !controller.signal.aborted) setError(failure instanceof Error && failure.message === 'This round is unavailable.' ? failure.message : 'The voting service could not be reached.');
      }
    }
    const visible = () => { if (document.visibilityState === 'visible') void read(); };
    void read();
    const interval = window.setInterval(visible, 60_000);
    window.addEventListener('pageshow', visible);
    document.addEventListener('visibilitychange', visible);
    return () => { ++version.current; controller.abort(); window.clearInterval(interval); window.removeEventListener('pageshow', visible); document.removeEventListener('visibilitychange', visible); };
  }, [reload]);

  return <main className="min-h-screen bg-ink px-4 py-7 text-bone sm:px-8 sm:py-10">
    <div className="mx-auto max-w-5xl">
      <nav aria-label="Portfolio" className="mb-7 flex items-center justify-between gap-4 text-sm sm:mb-12"><a href="/" className="font-bold uppercase tracking-[.2em] text-gold-bright">Masum Kaji</a><a href="/newsletter/" className="text-mist hover:text-bone">Market Notes ↗</a></nav>
      <h1 className="font-display text-[clamp(3.2rem,8vw,6rem)] leading-[.92] tracking-wide">Weekly Market Question</h1>
      <p className="mt-4 hidden max-w-2xl text-base leading-relaxed text-mist sm:block">Pick a direction for the rupee, see how readers voted, and return on Friday for the result.</p>
      {round && <RoundDetails key={round.week} round={round} refresh={refresh} onVote={value => { ++version.current; setRound(current => current?.week === round.week ? { ...current, ...value } : current); }} />}
      {!round && !error && <p role="status" className="my-8 text-mist">Loading the weekly round…</p>}
      {error && <div role="status" className="my-5 text-sm text-mist">{error} <button type="button" onClick={refresh} className={linkClass}>Retry</button> · <a href={settings.path} className={linkClass}>Current round</a></div>}
      <noscript>Enable JavaScript to load the live question and cast your vote.</noscript>
      <details className="mt-9 border-t border-white/15 py-5 text-sm text-mist">
        <summary className="w-fit cursor-pointer font-semibold text-bone">How the result is decided</summary>
        <p className="mt-3 max-w-3xl leading-relaxed">A new round opens each Saturday for the coming week. Voting closes Thursday at 6 pm IST. We check the final rates from Friday at 10 pm IST. On a market holiday, the last published rate that week counts once the data confirm it.</p>
        <p className="mt-2 max-w-3xl leading-relaxed">The ECB publishes rates against the euro. For the dollar and pound, we divide the rupees per euro by the dollars or pounds per euro on the same date. Both weekly prices are rounded to two decimals before comparison. <a href={ecb} className={linkClass}>European Central Bank ↗</a></p>
      </details>
    </div>
  </main>;
}
