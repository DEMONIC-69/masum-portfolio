import { useMemo, useState } from 'react';

type Plan = { id: number; name: string; kind: 'sip' | 'lump'; amount: string; start: string; years: string; rate: string; step: string };
type Point = { year: number; invested: number; value: number };
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const initial: Plan[] = [
  { id: 1, name: 'Monthly SIP', kind: 'sip', amount: '5000', start: '1', years: '10', rate: '12', step: '0' },
  { id: 2, name: 'Initial lump sum', kind: 'lump', amount: '100000', start: '1', years: '10', rate: '10', step: '0' },
];
function validNumber(s: string, min: number, max: number, integer = false) {
  return s.trim() !== '' && Number.isFinite(+s) && +s >= min && +s <= max && (!integer || Number.isInteger(+s));
}
function valid(p: Plan, years: number) {
  return validNumber(p.amount, 1, 1e9) && validNumber(p.start, 1, years * 12, true) && validNumber(p.rate, -50, 50) &&
    (p.kind === 'lump' || (validNumber(p.years, 1, 50, true) && validNumber(p.step, 0, 50)));
}
function project(plans: Plan[], years: number): Point[] {
  const balances = plans.map(() => 0);
  let invested = 0;
  const points: Point[] = [{ year: 0, invested: 0, value: 0 }];
  for (let month = 1; month <= years * 12; month++) {
    plans.forEach((p, i) => {
      const elapsed = month - +p.start;
      let contribution = 0;
      if (p.kind === 'lump' && elapsed === 0) contribution = +p.amount;
      if (p.kind === 'sip' && elapsed >= 0 && elapsed < +p.years * 12)
        contribution = +p.amount * Math.pow(1 + +p.step / 100, Math.floor(elapsed / 12));
      invested += contribution;
      balances[i] = (balances[i] + contribution) * Math.pow(1 + +p.rate / 100, 1 / 12);
    });
    if (month % 12 === 0) points.push({ year: month / 12, invested, value: balances.reduce((a, b) => a + b, 0) });
  }
  return points;
}
const panel = 'rounded-2xl border border-white/15 bg-ink-2 p-4 sm:p-6';
const input = 'mt-1 w-full min-w-0 rounded-lg border border-white/20 bg-ink px-3 py-2 text-sm text-bone';
function Field({ label, value, change, min, max, step = '1' }: { label: string; value: string; change: (s: string) => void; min: number; max: number; step?: string }) {
  return <label className="block text-xs text-mist">{label}<input type="number" className={input} value={value} min={min} max={max} step={step} onChange={e => change(e.target.value)} /></label>;
}
function Chart({ points }: { points: Point[] }) {
  const max = Math.max(1, ...points.flatMap(p => [p.invested, p.value]));
  const years = points[points.length - 1].year;
  const line = (k: 'invested' | 'value') => points.map((p, i) =>
    (i ? 'L' : 'M') + (25 + p.year / years * 550).toFixed(2) + ',' + (200 - p[k] / max * 175).toFixed(2)).join(' ');
  return <figure className="mt-5">
    <figcaption className="mb-3 flex flex-wrap gap-4 text-xs text-mist"><span className="text-gold-bright">● Projected value</span><span className="text-[#72b8a9]">● Contributions</span></figcaption>
    <svg role="img" aria-label="Projected growth and contributions" viewBox="0 0 600 230" className="w-full">
      {[25, 70, 115, 160, 200].map(y => <path key={y} d={'M25 ' + y + ' H575'} stroke="#ffffff22" strokeDasharray="4 4" />)}
      <path d={line('invested')} stroke="#72b8a9" strokeWidth="3" fill="none" />
      <path d={line('value')} stroke="#d9b46a" strokeWidth="3" fill="none" />
      <text x="25" y="223" fill="#a7a6ad" fontSize="13">Year 0</text><text x="575" y="223" textAnchor="end" fill="#a7a6ad" fontSize="13">Year {years}</text>
    </svg>
  </figure>;
}
export default function AdvancedPlanner() {
  const [plans, setPlans] = useState(initial);
  const [horizon, setHorizon] = useState('15');
  const [inflation, setInflation] = useState('6');
  const years = +horizon;
  const good = validNumber(horizon, 1, 50, true) && validNumber(inflation, 0, 30) && plans.length > 0 && plans.every(p => valid(p, years));
  const points = useMemo(() => good ? project(plans, years) : [], [plans, years, good]);
  const end = points[points.length - 1];
  const update = (id: number, patch: Partial<Plan>) => setPlans(old => old.map(p => p.id === id ? { ...p, ...patch } : p));
  const add = (kind: Plan['kind']) => setPlans(old => [...old, {
    id: Math.max(0, ...old.map(p => p.id)) + 1, name: kind === 'sip' ? 'Additional SIP' : 'Lump sum', kind,
    amount: kind === 'sip' ? '3000' : '50000', start: '1', years: '10', rate: '10', step: '0',
  }]);
  function exportCsv() {
    if (!end) return;
    const csv = ['Year,Contributions,Projected value,Gain or loss', ...points.map(p => [p.year, p.invested.toFixed(2), p.value.toFixed(2), (p.value - p.invested).toFixed(2)].join(','))].join(String.fromCharCode(10));
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'investment-projection.csv'; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,rgba(168,132,57,.17),transparent_50%),#090a0c] px-4 py-7 text-bone sm:px-8 sm:py-10">
    <div className="mx-auto max-w-6xl">
      <nav className="mb-8 flex flex-wrap gap-3 border-b border-white/15 pb-4 text-sm text-mist"><a href="/">Masum Kaji</a><span>/</span><a href="/links/">Tools</a><span>/</span><span>Investment planner</span></nav>
      <header className="mb-7"><p className="text-xs font-semibold uppercase tracking-widest text-gold-bright">Financial tools</p>
        <h1 className="mt-2 font-display text-[clamp(2.8rem,7vw,5.8rem)] leading-none">Advanced <span className="text-gold-bright">SIP &amp; Lump Sum</span> Planner</h1>
        <p className="mt-3 text-sm text-mist">Combine recurring investments and one-time deposits into one projection.</p>
        <a href="/sip-calculator/simple/" className="mt-3 inline-flex min-h-11 items-center text-sm text-gold-bright underline">Simple calculator and SIP goal tracker</a>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <section className={panel}><h2 className="mb-3 text-lg font-semibold">Projection settings</h2><div className="grid grid-cols-2 gap-3">
            <Field label="Horizon (years)" value={horizon} change={setHorizon} min={1} max={50} />
            <Field label="Inflation (% / year)" value={inflation} change={setInflation} min={0} max={30} step="0.1" />
          </div></section>
          {plans.map((p, i) => <section key={p.id} className={panel}>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-gold-bright">Investment {i + 1}</h2>
              <button type="button" className="min-h-10 text-sm text-mist" onClick={() => setPlans(old => old.filter(x => x.id !== p.id))}>Remove</button></div>
            <label className="block text-xs text-mist">Name<input className={input} value={p.name} maxLength={60} onChange={e => update(p.id, { name: e.target.value })} /></label>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block text-xs text-mist">Type<select className={input} value={p.kind} onChange={e => update(p.id, { kind: e.target.value as Plan['kind'] })}><option value="sip">Monthly SIP</option><option value="lump">Lump sum</option></select></label>
              <Field label="Amount (₹)" value={p.amount} change={v => update(p.id, { amount: v })} min={1} max={1e9} />
              <Field label="Start month" value={p.start} change={v => update(p.id, { start: v })} min={1} max={Math.max(1, years * 12)} />
              <Field label="Annual return (%)" value={p.rate} change={v => update(p.id, { rate: v })} min={-50} max={50} step="0.1" />
              {p.kind === 'sip' && <><Field label="SIP duration (years)" value={p.years} change={v => update(p.id, { years: v })} min={1} max={50} />
                <Field label="Annual SIP increase (%)" value={p.step} change={v => update(p.id, { step: v })} min={0} max={50} step="0.1" /></>}
            </div>
          </section>)}
          <div className="flex flex-wrap gap-2">{(['sip', 'lump'] as const).map(kind => <button key={kind} type="button" disabled={plans.length >= 20} onClick={() => add(kind)} className="min-h-11 rounded-lg border border-gold/60 px-4 text-sm text-gold-bright disabled:opacity-40">+ Add {kind === 'sip' ? 'SIP' : 'lump sum'}</button>)}
            <button type="button" onClick={() => setPlans(initial.map(p => ({ ...p })))} className="min-h-11 px-3 text-sm text-mist">Reset investments</button></div>
        </div>
        <section className={panel}><h2 className="text-sm text-mist">Projected portfolio value</h2>
          {end ? <><output className="mt-2 block break-words text-[clamp(1.8rem,4vw,3.5rem)] font-semibold tabular-nums">{money.format(end.value)}</output>
            <div className="mt-4 grid grid-cols-2 gap-2">{[
              ['Total invested', money.format(end.invested)], ['Gain / loss', money.format(end.value - end.invested)],
              ['Inflation-adjusted value', money.format(end.value / Math.pow(1 + +inflation / 100, years))],
              ['Return on contributions', ((end.value / end.invested - 1) * 100).toFixed(1) + '%'],
            ].map(([label, value]) => <div key={label} className="min-w-0 rounded-lg border border-white/12 bg-ink p-3"><p className="text-xs text-mist">{label}</p><strong className="mt-1 block break-words text-sm text-gold-bright">{value}</strong></div>)}</div>
            <Chart points={points} />
            <button type="button" onClick={exportCsv} className="min-h-11 text-sm text-gold-bright underline">Download yearly CSV</button>
            <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold">Year-by-year breakdown</summary>
              <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-xs tabular-nums"><thead><tr><th>Year</th><th>Invested</th><th>Value</th></tr></thead>
                <tbody>{points.map(p => <tr key={p.year} className="border-b border-white/10"><td className="py-2">{p.year}</td><td>{money.format(p.invested)}</td><td>{money.format(p.value)}</td></tr>)}</tbody></table></div>
            </details></> : <p role="status" className="mt-3 text-sm text-mist">Enter valid settings and at least one investment. Start months must fall within the horizon.</p>}
          <p className="mt-4 text-xs leading-relaxed text-mist">Contributions occur at the start of each month. Annual returns are converted to effective monthly rates. SIP increases apply every 12 contributions. Estimates exclude taxes and fees and do not guarantee returns.</p>
        </section>
      </div>
      <section className="mt-12 space-y-5" aria-labelledby="why-advanced-sip">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-bright">About this planner</p>
          <h2 id="why-advanced-sip" className="mt-2 text-2xl font-semibold sm:text-3xl">Why I built an advanced SIP calculator</h2>
          <p className="mt-3 leading-relaxed text-mist">Basic SIP calculators are everywhere, and they are useful for a quick estimate. Real investment plans often involve more than one monthly SIP, additional lump sums and contributions that increase over time. I built this calculator to bring those decisions into one portfolio projection in Indian rupees.</p>
          <p className="mt-3 text-sm text-mist">Built by <a href="/about/" className="text-gold-bright underline">Masum Kaji</a> for exploring investment scenarios.</p>
        </div>
        <h2 className="text-xl font-semibold">Advanced SIP and lump-sum features</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Multiple investments', 'Combine several SIPs and lump sums in a single portfolio.'],
            ['Flexible timing', 'Set a start month and choose each SIP duration.'],
            ['Annual step-up SIP', 'Increase monthly contributions by a chosen percentage each year.'],
            ['Individual return assumptions', 'Compare investments using different annual return estimates.'],
            ['Inflation adjustment', 'See an estimated future value in today’s purchasing power.'],
            ['Growth breakdown', 'Review contributions, gain or loss, the growth chart and yearly CSV export.'],
          ].map(([title, description]) => <li key={title} className="rounded-xl border border-white/15 bg-ink-2 p-4">
            <h3 className="font-semibold text-gold-bright">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mist">{description}</p>
          </li>)}
        </ul>
        <div className="max-w-3xl space-y-3">
          <h2 className="text-xl font-semibold">Frequently asked questions</h2>
          <details className="rounded-xl border border-white/15 p-4">
            <summary className="cursor-pointer font-semibold">How is this different from a basic SIP calculator?</summary>
            <p className="mt-2 text-sm leading-relaxed text-mist">A basic calculator usually projects one recurring contribution. This planner combines multiple SIPs and lump sums with separate start dates, return assumptions and optional annual SIP increases.</p>
          </details>
          <details className="rounded-xl border border-white/15 p-4">
            <summary className="cursor-pointer font-semibold">Can I combine a monthly SIP with a future lump sum?</summary>
            <p className="mt-2 text-sm leading-relaxed text-mist">Yes. Add a SIP for your monthly investment and a lump sum with its own start month. The projection combines both over your selected horizon.</p>
          </details>
          <details className="rounded-xl border border-white/15 p-4">
            <summary className="cursor-pointer font-semibold">Are the projected returns guaranteed?</summary>
            <p className="mt-2 text-sm leading-relaxed text-mist">No. The calculator uses your assumed annual rates and excludes taxes and fees. Actual market returns can vary and losses are possible.</p>
          </details>
        </div>
      </section>
      <footer className="mt-8 border-t border-white/15 pt-4 text-sm text-mist"><a href="/links/">All tools</a></footer>
    </div>
  </main>;
}
