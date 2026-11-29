import { useEffect, useRef, useState, type FormEvent } from 'react';
import { accessGoal, currentMonth, monthLabel, projectGoal, type SipGoal } from './sipGoal';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const field = 'mt-1.5 block min-h-11 w-full min-w-0 rounded-lg border border-white/20 bg-ink px-3 text-sm text-bone focus:border-gold-bright';
const action = 'min-h-11 rounded-lg bg-gold-bright px-5 text-sm font-semibold text-ink hover:bg-[#edca86] disabled:opacity-50';
const secondary = 'min-h-11 text-sm font-semibold text-gold-bright underline decoration-gold/45 underline-offset-4 hover:text-bone';
const monthKey = /^\d{4}-(0[1-9]|1[0-2])$/;
type Save = (change: (current: SipGoal | null) => SipGoal | null, confirmation: string) => Promise<boolean>;

function existingGoal(current: SipGoal | null, id: string) {
  if (current?.id !== id) throw new Error('This goal changed in another tab. Check the current goal and try again.');
  return current;
}

function TargetForm({ goal, monthly, rate, today, busy, save, done }: {
  goal: SipGoal | null; monthly: number | null; rate: number | null; today: string;
  busy: boolean; save: Save; done?: () => void;
}) {
  const [target, setTarget] = useState(String(goal?.target ?? 1_000_000));
  const [start, setStart] = useState(goal?.start ?? today);
  const amount = goal?.monthly ?? monthly;
  const annualReturn = goal?.annualReturn ?? rate;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = Number(target);
    if (amount === null || annualReturn === null || !Number.isSafeInteger(value) || value < 1 ||
        !monthKey.test(start) || start > today || start.startsWith('0000')) return;
    const success = await save(current => {
      if (goal) return { ...existingGoal(current, goal.id), target: value };
      if (current) throw new Error('Another tab already saved a goal. Your saved plan is shown here.');
      return { id: crypto.randomUUID(), monthly: amount, annualReturn, target: value, start, contributions: {} };
    }, goal ? 'Target updated.' : 'Goal saved. You can now log your first month.');
    if (success) done?.();
  }

  return <form onSubmit={submit} className="mt-4">
    <p className="text-sm leading-relaxed text-mist">{amount !== null && annualReturn !== null
      ? `This goal uses a monthly SIP of ${money.format(amount)} and an expected annual return of ${annualReturn}%.`
      : 'Enter a valid monthly SIP and expected return in the calculator above.'}</p>
    <div className="mt-4 flex flex-wrap items-end gap-3">
      <label className="min-w-0 grow basis-44 text-sm font-medium sm:max-w-60">Target amount (₹)
        <input className={field} type="number" name="goal-target" min="1" max={Number.MAX_SAFE_INTEGER} step="1" required value={target} onChange={e => setTarget(e.target.value)} />
      </label>
      {!goal && <label className="min-w-0 grow basis-40 text-sm font-medium sm:max-w-52">First SIP month
        <input className={field} type="month" name="goal-start" min="0001-01" max={today} required value={start} onChange={e => setStart(e.target.value)} />
      </label>}
      <button className={action} disabled={busy || amount === null || annualReturn === null} type="submit">{goal ? 'Save target' : 'Save my goal'}</button>
      {goal && <button type="button" disabled={busy} onClick={done} className={secondary}>Cancel</button>}
    </div>
  </form>;
}

function MonthlyCheckIn({ goal, today, busy, save }: { goal: SipGoal; today: string; busy: boolean; save: Save }) {
  const [month, setMonth] = useState(today);
  const entries = Object.entries(goal.contributions).sort(([a], [b]) => b.localeCompare(a));
  const recorded = goal.contributions[month];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = new FormData(event.currentTarget).get('check-in-amount');
    const amount = Number(raw);
    if (typeof raw !== 'string' || raw.trim() === '' || !Number.isSafeInteger(amount) || amount < 0 ||
        !monthKey.test(month) || month < goal.start || month > currentMonth()) return;
    await save(current => {
      const latest = existingGoal(current, goal.id);
      return { ...latest, contributions: { ...latest.contributions, [month]: amount } };
    }, monthLabel(month) + ' saved at ' + money.format(amount) + '.');
  }
  return <div className="mt-6 border-t border-white/12 pt-5">
    <h3 className="text-base font-semibold">Monthly check-in</h3>
    <p className="mt-1 text-sm leading-relaxed text-mist">Enter the full amount for the month, including top-ups. Use ₹0 for a skipped month. Saving again replaces that month’s entry.</p>
    <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="min-w-0 grow basis-36 text-sm font-medium sm:max-w-48">Month
        <input className={field} type="month" name="check-in-month" min={goal.start} max={today} required value={month} onChange={e => setMonth(e.target.value)} />
      </label>
      <label className="min-w-0 grow basis-40 text-sm font-medium sm:max-w-56">Amount invested (₹)
        <input key={month + ':' + recorded} className={field} type="number" name="check-in-amount" min="0" max={Number.MAX_SAFE_INTEGER} step="1" required defaultValue={recorded ?? goal.monthly} />
      </label>
      <button type="submit" className={action} disabled={busy}>Save check-in</button>
    </form>
    {entries.length > 0 && <details className="mt-4 rounded-lg border border-white/12">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">Contribution history ({entries.length})</summary>
      <ul className="max-h-60 overflow-auto px-4 pb-2">{entries.map(([key, amount]) => <li key={key} className="flex justify-between gap-4 border-t border-white/10 py-2 text-sm">
        <span>{monthLabel(key)}</span><span className="tabular-nums text-mist">{money.format(amount)}</span>
      </li>)}</ul>
    </details>}
  </div>;
}

function SavedGoal({ goal, today, save, busy }: { goal: SipGoal; today: string; save: Save; busy: boolean }) {
  const [manage, setManage] = useState<'none' | 'target' | 'remove'>('none');
  const { planned, updated, logged } = projectGoal(goal, today);
  const change = planned !== null && updated !== null ? updated - planned : null;
  const finish = (month: number | null) => month === null ? 'No date within 50 years' : monthLabel(month);
  const shift = change === null ? '' : change === 0 ? 'On the planned schedule' : Math.abs(change) + (Math.abs(change) === 1 ? ' month ' : ' months ') + (change < 0 ? 'earlier' : 'later');

  return <>
    <p className="mt-3 text-lg font-semibold text-bone">Target <span className="text-gold-bright">{money.format(goal.target)}</span></p>
    <p className="mt-1 text-sm text-mist">{money.format(goal.monthly)} monthly · {goal.annualReturn}% expected annual return · Started {monthLabel(goal.start)}</p>
    <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {[
        ['Logged contributions', money.format(logged)],
        ['Planned finish', finish(planned)],
        ['Updated estimate', finish(updated)],
      ].map(([label, value]) => <div key={label} className="min-w-0 rounded-lg border border-white/12 bg-black/20 p-3.5 first:col-span-2 sm:first:col-span-1">
        <dt className="text-xs font-medium text-mist">{label}</dt><dd className="mt-1 text-xl font-semibold text-bone [overflow-wrap:anywhere]">{value}</dd>
        {label === 'Updated estimate' && shift && <dd className="mt-1 text-xs text-gold-bright">{shift}</dd>}
      </div>)}
    </dl>
    <details className="mt-3 text-xs leading-relaxed text-mist">
      <summary className="w-fit cursor-pointer py-1 font-semibold">How the dates are estimated</summary>
      <p className="mt-1">The planned finish assumes every SIP was paid. The updated estimate counts unlogged past months as ₹0 and uses the planned SIP from this month onward until you record a payment. Both dates use the saved return assumption and month-end values, looking up to 50 years ahead.</p>
    </details>
    <MonthlyCheckIn key={today} goal={goal} today={today} busy={busy} save={save} />
    <div className="mt-3 flex flex-wrap items-center gap-x-5">
      {manage === 'none' && <>
        <button type="button" onClick={() => setManage('target')} className={secondary}>Edit target</button>
        <button type="button" onClick={() => setManage('remove')} className="min-h-11 text-xs text-mist underline underline-offset-4">Delete goal</button>
      </>}
    </div>
    {manage === 'target' && <TargetForm goal={goal} monthly={goal.monthly} rate={goal.annualReturn} today={today} busy={busy} save={save} done={() => setManage('none')} />}
    {manage === 'remove' && <div className="mt-2 rounded-lg border border-white/15 p-4">
      <p className="text-sm text-bone">Delete this goal and all its check-ins from this browser?</p>
      <div className="mt-2 flex flex-wrap items-center gap-5">
        <button className={secondary} type="button" onClick={() => setManage('none')} disabled={busy}>Keep goal</button>
        <button className="min-h-11 text-sm font-semibold text-[#ffb0a4]" type="button" disabled={busy} onClick={() => void save(current => { existingGoal(current, goal.id); return null; }, 'Goal and check-ins deleted.')}>Delete goal and check-ins</button>
      </div>
    </div>}
  </>;
}

export default function SipGoalTracker({ monthly, rate }: { monthly: number | null; rate: number | null }) {
  const [goal, setGoal] = useState<SipGoal | null | undefined>(undefined);
  const [today, setToday] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const version = useRef(0);

  useEffect(() => {
    async function read() {
      const id = ++version.current;
      setToday(currentMonth());
      try {
        const saved = await accessGoal();
        if (id === version.current) { setGoal(saved); setError(''); }
      } catch { if (id === version.current) setError('Browser storage is unavailable. Enable site storage to save or reopen your goal.'); }
    }
    try { channel.current = new BroadcastChannel('masum-sip-goal'); channel.current.onmessage = () => { setMessage(''); void read(); }; }
    catch { /* Refocusing the tab also reloads the saved plan. */ }
    void read();
    window.addEventListener('focus', read);
    window.addEventListener('pageshow', read);
    const rollover = window.setInterval(() => setToday(currentMonth()), 60_000);
    return () => {
      ++version.current;
      window.clearInterval(rollover);
      window.removeEventListener('focus', read);
      window.removeEventListener('pageshow', read);
      channel.current?.close();
      channel.current = null;
    };
  }, [retry]);

  const save: Save = async (change, confirmation) => {
    setBusy(true); setError(''); setMessage('');
    try {
      const saved = await accessGoal(change);
      ++version.current;
      setGoal(saved); setMessage(confirmation);
      channel.current?.postMessage('updated');
      return true;
    } catch (reason) {
      setError(reason instanceof Error && !(reason instanceof DOMException) ? reason.message : 'Your changes could not be saved. Check browser storage and try again.');
      return false;
    } finally { setBusy(false); }
  };

  return <section id="sip-goal" aria-labelledby="sip-goal-title" className="mt-5 scroll-mt-5 rounded-2xl border border-gold/35 bg-ink-2 p-5 sm:p-7">
    <h2 id="sip-goal-title" className="font-display text-4xl tracking-wide text-bone">SIP goal tracker</h2>
    <p className="mt-2 text-sm text-mist">{goal ? 'Your plan and check-ins are saved in this browser on this device.' : 'Save a target in this browser, then log each month’s investment to update your projected finish date.'}</p>
    {goal === null && today && <TargetForm goal={null} monthly={monthly} rate={rate} today={today} busy={busy} save={save} />}
    {goal && today && <SavedGoal key={goal.id} goal={goal} today={today} save={save} busy={busy} />}
    <p role="status" className={message ? 'mt-3 text-sm text-gold-bright' : 'sr-only'}>{message}</p>
    {error && <p role="alert" className="mt-3 text-sm text-[#ffb0a4]">{error} <button type="button" className={secondary} onClick={() => setRetry(n => n + 1)}>Reload saved goal</button></p>}
    <noscript>Enable JavaScript to save a goal and record monthly check-ins.</noscript>
  </section>;
}
