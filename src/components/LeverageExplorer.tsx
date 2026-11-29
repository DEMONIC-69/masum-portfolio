import { useEffect, useRef, useState } from 'react';
import {
  brokerLoan,
  calculateLeverage,
  chartMaximum,
  exampleStockMove,
  maxStockMove,
  minStockMove,
  startingEquity,
  startingPosition,
} from './leverageModel';
import type { LeverageScene } from './leverageScene';

type View = 'flat' | 'loading' | 'three-d' | 'unavailable';

const buttonClass = 'rounded-md border border-gold/55 px-3 py-2 text-sm font-semibold text-gold-bright hover:border-gold-bright hover:text-bone disabled:cursor-not-allowed disabled:opacity-60';
const presets = [-50, -30, exampleStockMove, 0, 25] as const;
const formatMove = (value: number) => value === 0 ? '0%' : (value < 0 ? '−' : '+') + Math.abs(value) + '%';

function PositionBar({ equity }: { equity: number }) {
  return <div className="leverage-column">
    <div className="leverage-debt" style={{ height: brokerLoan / chartMaximum * 100 + '%' }} />
    <div className="leverage-equity" style={{ height: equity / chartMaximum * 100 + '%' }} />
  </div>;
}

export default function LeverageExplorer() {
  const [stockMove, setStockMove] = useState(exampleStockMove);
  const [isInteractive, setIsInteractive] = useState(false);
  const [view, setView] = useState<View>('flat');
  const { position, equity, equityReturn } = calculateLeverage(stockMove);
  const graphics = useRef<HTMLDivElement>(null);
  const mountedScene = useRef<LeverageScene | null>(null);
  const sceneRequest = useRef(0);
  const latestEquity = useRef(equity);

  useEffect(() => {
    setIsInteractive(true);
    return () => {
      sceneRequest.current += 1;
      mountedScene.current?.dispose();
      mountedScene.current = null;
    };
  }, []);

  useEffect(() => {
    latestEquity.current = equity;
    mountedScene.current?.setEquity(equity);
  }, [equity]);

  async function toggleView() {
    if (view === 'three-d') {
      sceneRequest.current += 1;
      mountedScene.current?.dispose();
      mountedScene.current = null;
      setView('flat');
      return;
    }

    setView('loading');
    const request = ++sceneRequest.current;
    try {
      const { createLeverageScene } = await import('./leverageScene');
      if (sceneRequest.current !== request || !graphics.current) return;
      mountedScene.current = createLeverageScene(graphics.current, latestEquity.current, () => {
        if (sceneRequest.current !== request) return;
        sceneRequest.current += 1;
        mountedScene.current?.dispose();
        mountedScene.current = null;
        setView('unavailable');
      });
      setView('three-d');
    } catch {
      if (sceneRequest.current === request) setView('unavailable');
    }
  }

  return (
    <section aria-labelledby="leverage-calculator-title" className="my-7 rounded-xl border border-gold/35 bg-ink-2 p-4 leading-normal sm:p-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <h3 id="leverage-calculator-title" className="font-display text-3xl leading-none tracking-wide text-bone sm:text-4xl">Try a price move</h3>
        <button
          type="button"
          className={buttonClass}
          onClick={toggleView}
          disabled={!isInteractive || view === 'loading'}
          aria-controls="leverage-chart"
        >
          {view === 'three-d' ? 'Use 2D view' : view === 'loading' ? 'Loading 3D…' : view === 'unavailable' ? 'Retry 3D' : 'View in 3D'}
        </button>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <figure id="leverage-chart" className="min-w-0 rounded-lg border border-white/10 bg-ink p-3 sm:p-4">
          <div className="leverage-plot" aria-hidden="true">
            <div className={'leverage-bars' + (view === 'three-d' ? ' invisible' : '')}>
              <PositionBar equity={startingEquity} />
              <PositionBar equity={equity} />
            </div>
            <div ref={graphics} className={'leverage-3d' + (view === 'three-d' ? '' : ' invisible')} />
          </div>
          <figcaption>
            <dl className="grid grid-cols-2 gap-2 pt-3 text-center text-sm text-mist tabular-nums">
              <div><dt>At purchase</dt><dd className="font-semibold text-bone">₹{startingPosition}</dd></div>
              <div><dt>After price move</dt><dd className="font-semibold text-bone">₹{position}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-white/10 pt-3 text-xs text-bone sm:text-sm">
              <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="size-2.5 rounded-xs bg-[#60c9b3]" /> Your equity</span>
              <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="size-2.5 rounded-xs bg-gold-bright" /> Broker loan</span>
            </div>
          </figcaption>
        </figure>
        <div className="min-w-0 py-1 text-sm">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <label htmlFor="leverage-stock-move" className="font-semibold text-bone">Stock price change</label>
            <span aria-hidden="true" className="text-xl font-semibold text-gold-bright tabular-nums">{formatMove(stockMove)}</span>
          </div>
          <input
            id="leverage-stock-move"
            className="block h-8 w-full cursor-pointer accent-gold-bright disabled:cursor-default"
            type="range"
            min={minStockMove}
            max={maxStockMove}
            step={1}
            value={stockMove}
            disabled={!isInteractive}
            aria-valuetext={formatMove(stockMove)}
            onChange={event => setStockMove(event.currentTarget.valueAsNumber)}
          />
          <div className="mt-1 flex flex-wrap justify-between gap-1.5" aria-label="Example stock moves">
            {presets.map(value => <button
              key={value}
              type="button"
              className={'min-h-8 min-w-9 rounded border px-1.5 text-xs tabular-nums disabled:opacity-60 ' +
                (stockMove === value ? 'border-gold/60 bg-gold/15 text-gold-bright' : 'border-white/14 text-mist hover:border-gold/60 hover:text-bone')}
              aria-pressed={stockMove === value}
              disabled={!isInteractive}
              onClick={() => setStockMove(value)}
            >
              {formatMove(value)}
            </button>)}
          </div>
          <div className="mt-5 border-t border-white/12 pt-4">
            <div className="flex items-baseline justify-between gap-3 text-mist">
              <span>Broker loan</span><span className="font-semibold text-gold-bright">₹{brokerLoan}</span>
            </div>
            <p aria-live="polite" aria-atomic="true" className="mt-3">
              <span className="block text-sm font-semibold text-bone">Your equity</span>
              <span className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                <strong className="text-4xl font-semibold leading-none tracking-tight text-bone">₹{equity}</strong>
                <span className={equityReturn < 0 ? 'text-[#ff9588]' : equityReturn > 0 ? 'text-[#77dcc5]' : 'text-mist'}>
                  {formatMove(equityReturn)} from purchase
                </span>
              </span>
            </p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-mist sm:text-sm">Illustration with a fixed ₹{brokerLoan} loan, before interest, fees or an earlier forced sale.</p>
      {view === 'unavailable' && <p role="status" className="mt-2 text-xs text-mist sm:text-sm">3D is unavailable on this device. The 2D chart still updates with the slider.</p>}
    </section>
  );
}
