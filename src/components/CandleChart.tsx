import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { MarketCandle, Timeframe } from '../marketFeedTypes';

const MIN_BARS = 15;
const MAX_BARS = 200;
const formatPrice = (value: number) => value.toLocaleString('en-US', {
  minimumFractionDigits: value < 10 ? 4 : 2, maximumFractionDigits: value < 10 ? 6 : 2,
});

function chartTime(seconds: number, interval: Timeframe, detailed = false) {
  const date = new Date(seconds * 1000);
  if (interval === '1mo') return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  if (interval === '1w' || interval === '1d') return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(detailed ? { year: 'numeric' } : {}) });
  return date.toLocaleString('en-US', detailed
    ? { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function CandleChart({ candles, liveCandle, interval, symbol }: {
  candles: MarketCandle[]; liveCandle?: MarketCandle; interval: Timeframe; symbol: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; offset: number; id: number; moved: boolean } | null>(null);
  const [width, setWidth] = useState(760);
  const [count, setCount] = useState(60);
  const [offset, setOffset] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const chartCandles = liveCandle && liveCandle.time > candles[candles.length - 1].time ? [...candles, liveCandle] : candles;
  const total = chartCandles.length;

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let initial = true;
    const observer = new ResizeObserver(entries => {
      const next = Math.max(240, Math.round(entries[0].contentRect.width));
      setWidth(next);
      if (initial && next < 520) setCount(36);
      initial = false;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleCount = Math.min(count, total);
  const safeOffset = Math.min(offset, Math.max(0, total - visibleCount));
  const end = total - safeOffset;
  const start = Math.max(0, end - visibleCount);
  const visible = chartCandles.slice(start, end);
  const height = width < 520 ? 310 : 370;
  const right = width < 520 ? 68 : 86;
  const top = 12, bottom = height - 29, plotWidth = Math.max(100, width - right);
  const step = plotWidth / Math.max(1, visible.length);
  const low = Math.min(...visible.map(c => c.low));
  const high = Math.max(...visible.map(c => c.high));
  const padding = (high - low || high * .001 || 1) * .08;
  const min = low - padding, max = high + padding;
  const y = (value: number) => top + (max - value) / (max - min) * (bottom - top);
  const x = (i: number) => (i + .5) * step;
  const active = hover !== null && hover >= 0 && hover < visible.length ? hover : visible.length - 1;
  const selected = visible[active];
  const last = chartCandles[total - 1];
  const ticks = Array.from({ length: 5 }, (_, i) => max - (max - min) * i / 4);
  const labelCount = width < 520 ? 3 : 5;
  const labels = Array.from({ length: labelCount }, (_, i) => Math.min(visible.length - 1, Math.floor((i + .5) * visible.length / labelCount)));

  function zoom(factor: number) {
    const next = Math.max(MIN_BARS, Math.min(MAX_BARS, Math.round(count * factor)));
    setCount(next);
    setOffset(v => Math.min(v, Math.max(0, total - Math.min(next, total))));
    setHover(null);
  }
  function movePointer(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) * width / rect.width;
    if (drag.current && drag.current.id === event.pointerId) {
      const delta = event.clientX - drag.current.x;
      if (Math.abs(delta) > 4) {
        drag.current.moved = true;
        setDragging(true);
        setHover(null);
        setOffset(Math.max(0, Math.min(total - visibleCount, drag.current.offset + Math.round(delta / step))));
      }
      return;
    }
    setHover(px >= 0 && px < plotWidth ? Math.min(visible.length - 1, Math.floor(px / step)) : null);
  }
  function pointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    drag.current = { x: event.clientX, offset: safeOffset, id: event.pointerId, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerEnd(event: PointerEvent<SVGSVGElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (!current.moved) {
      const rect = event.currentTarget.getBoundingClientRect();
      const px = (event.clientX - rect.left) * width / rect.width;
      setHover(px >= 0 && px < plotWidth ? Math.min(visible.length - 1, Math.floor(px / step)) : null);
    }
    drag.current = null;
    setDragging(false);
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoom(.75); }
    else if (event.key === '-') { event.preventDefault(); zoom(1.33); }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setHover(Math.max(0, Math.min(visible.length - 1, active + (event.key === 'ArrowLeft' ? -1 : 1))));
    } else if (event.key === 'Home') { event.preventDefault(); setOffset(0); setHover(null); }
  }

  if (!selected || !last) return null;
  const button = 'min-h-9 rounded-lg border border-white/15 px-3 text-xs font-semibold text-mist hover:border-gold hover:text-bone disabled:opacity-40';
  return <div ref={container} className="mt-5 min-w-0 rounded-xl border border-white/15 bg-[#101214] p-2 sm:p-4"
    tabIndex={0} onKeyDown={keyboard} role="group" aria-label="Interactive candlestick chart. Use arrow keys to inspect candles, plus and minus to zoom, Home for latest.">
    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold uppercase tracking-widest text-mist">{symbol} · {interval} · Candles</p>
      <div className="flex flex-wrap gap-1.5" aria-label="Chart controls">
        <button type="button" className={button} onClick={() => zoom(1.33)} disabled={count >= MAX_BARS || count >= total} aria-label="Zoom out">−</button>
        <button type="button" className={button} onClick={() => zoom(.75)} disabled={count <= MIN_BARS} aria-label="Zoom in">+</button>
        <button type="button" className={button} onClick={() => { setOffset(0); setCount(width < 520 ? 36 : 60); setHover(null); }}>Latest</button>
      </div>
    </div>
    <div className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 px-1 py-2 text-xs tabular-nums text-mist">
      <span>{chartTime(selected.time, interval, true)}</span>
      {liveCandle?.time === selected.time && <span className="text-gold-bright">Forming</span>}
      {([['O', selected.open], ['H', selected.high], ['L', selected.low], ['C', selected.close]] as const).map(([label, value]) =>
        <span key={label} className={label === 'C' ? (selected.close >= selected.open ? 'text-emerald-400' : 'text-rose-400') : ''}>{label} {formatPrice(value)}</span>)}
    </div>
    <svg viewBox={'0 0 ' + width + ' ' + height} className="block w-full touch-pan-y select-none" style={{ cursor: dragging ? 'grabbing' : 'crosshair' }}
      role="img" aria-label="Candlesticks showing open, high, low and close prices"
      onPointerMove={movePointer} onPointerDown={pointerDown} onPointerUp={pointerEnd}
      onPointerCancel={() => { drag.current = null; setDragging(false); setHover(null); }}
      onPointerLeave={() => { if (!drag.current) setHover(null); }}>
      <defs><clipPath id="market-candle-plot"><rect x="0" y={top} width={plotWidth} height={bottom - top} /></clipPath></defs>
      {ticks.map((price, i) => <g key={i}>
        <line x1="0" x2={plotWidth} y1={y(price)} y2={y(price)} stroke="#ffffff" strokeOpacity=".1" />
        <text x={plotWidth + 5} y={y(price) + 4} fill="#a4a6aa" fontSize="10">{formatPrice(price)}</text>
      </g>)}
      {labels.map((i, n) => <g key={n}>
        <line x1={x(i)} x2={x(i)} y1={top} y2={bottom} stroke="#ffffff" strokeOpacity=".07" />
        <text x={x(i)} y={height - 8} textAnchor="middle" fill="#a4a6aa" fontSize="10">{chartTime(visible[i].time, interval)}</text>
      </g>)}
      <g clipPath="url(#market-candle-plot)">
        {visible.map((c, i) => {
          const color = c.close >= c.open ? '#34d399' : '#fb7185';
          const bodyWidth = Math.max(1.2, Math.min(14, step * .68));
          return <g key={c.time}>
            <line x1={x(i)} x2={x(i)} y1={y(c.high)} y2={y(c.low)} stroke={color} strokeWidth="1.2" />
            <rect x={x(i) - bodyWidth / 2} y={Math.min(y(c.open), y(c.close))} width={bodyWidth}
              height={Math.max(1.4, Math.abs(y(c.open) - y(c.close)))} fill={color} rx=".6" />
          </g>;
        })}
        {hover !== null && <g stroke="#d9b46a" strokeDasharray="4 4" strokeOpacity=".8">
          <line x1={x(active)} x2={x(active)} y1={top} y2={bottom} />
          <line x1="0" x2={plotWidth} y1={y(selected.close)} y2={y(selected.close)} />
        </g>}
      </g>
      <line x1={plotWidth} x2={plotWidth} y1={top} y2={bottom} stroke="#ffffff" strokeOpacity=".14" />
      <line x1="0" x2={plotWidth} y1={bottom} y2={bottom} stroke="#ffffff" strokeOpacity=".14" />
    </svg>
    <p className="px-1 pb-1 text-[11px] text-mist">Drag horizontally to explore · Hover or tap to inspect · Forming candle shown when available · Local time</p>
  </div>;
}


