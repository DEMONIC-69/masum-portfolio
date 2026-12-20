import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { marketViews, type MarketView } from '../data/portfolio';
import weeklyMarket from '../data/weeklyMarket.json';
import { EASE, SectionHeading } from './fx';

const filters = ['All', 'Daily', 'Weekly', 'Monthly'] as const;

export default function OpenJournal() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const views = useMemo(() => marketViews.filter((item) => filter === 'All' || item.cadence === filter), [filter]);

  return <>
    <SectionHeading kicker="Research notes · updated as views develop" title="Market Journal" aside={<p className="max-w-sm text-sm leading-relaxed text-mist">Daily, weekly, and monthly perspectives on markets. Each view can include a thesis, evidence, scenarios, risks, and source links.</p>} />
    <div className="gutter mb-6 flex flex-wrap gap-3"><a href="/market-sentiment/" className="inline-flex min-h-11 items-center rounded-lg border border-gold/40 bg-gold/10 px-4 text-sm font-semibold text-gold-bright hover:border-gold-bright">Live Markets Sentiment →</a><a href={weeklyMarket.path} className="inline-flex min-h-11 items-center rounded-lg border border-gold/40 bg-gold/10 px-4 text-sm font-semibold text-gold-bright hover:border-gold-bright">Vote on the Weekly Market Question →</a></div>
    {marketViews.length > 0 && <div className="gutter mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter market views by timeframe">
      {filters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[.16em] transition ${filter === item ? 'border-gold/70 bg-gold/10 text-gold-bright' : 'border-white/10 text-mist hover:border-white/25 hover:text-bone'}`}>{item}</button>)}
    </div>}
    {views.length ? <div className="gutter grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {views.map((view, i) => <MarketCard key={`${view.date}-${view.title}`} view={view} index={i} />)}
    </div> : <p className="gutter text-sm text-mist">
      {marketViews.length ? 'No notes in this timeframe yet.' : 'My first public market note will appear here.'}{' '}
      <a href="/newsletter/" className="text-gold-bright underline underline-offset-4">Get Market Notes</a>
    </p>}
    <p className="gutter mt-5 text-xs leading-relaxed text-smoke">Research commentary for education and discussion. It is not personalized financial advice or a trade instruction. Views can change; check the date and linked sources.</p>
  </>;
}

function MarketCard({ view, index }: { view: MarketView; index: number }) {
  return <motion.article initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .55, delay: index * .05, ease: EASE }} className="block overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[.045] to-transparent p-5 text-left">
      <div className="flex items-center justify-between gap-3"><span className="text-[10px] font-bold uppercase tracking-[.22em] text-gold-bright">{view.market}</span><span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] uppercase tracking-widest text-smoke">{view.cadence}</span></div>
      <p className="mt-5 text-[10px] uppercase tracking-[.18em] text-smoke">{view.date}</p><h3 className="mt-2 font-display text-2xl text-bone">{view.title}</h3><p className="mt-3 text-sm leading-relaxed text-mist">{view.summary}</p>
      {view.url && <a href={view.url} className="mt-4 inline-block text-sm font-semibold text-gold-bright underline underline-offset-4">Watch and read the research ↗</a>}
  </motion.article>;
}
