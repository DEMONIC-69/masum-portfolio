import { Fragment, useEffect, useState } from 'react';
import calculator from '../data/investmentCalculator.json';
import { projectInvestment, type InvestmentMode, type InvestmentPoint } from './investmentProjection';
import SipGoalTracker from './SipGoalTracker';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
});
const chartUnits = [[1e12, 'L Cr'], [1e7, 'Cr'], [1e5, 'L'], [1e3, 'K']] as const;

function formatChartRupees(value: number) {
  const [divisor, suffix] = chartUnits.find(([size]) => value >= size) ?? [1, ''];
  return '₹' + Math.round(value / divisor * 10) / 10 + suffix;
}
const integer = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const percentage = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

const amountSettings = {
  sip: { label: 'Monthly investment', min: 100, max: 200_000, step: 1, sliderStep: 100, unit: '₹', prefix: true },
  lumpSum: { label: 'One-time investment', min: 100, max: 10_000_000, step: 1, sliderStep: 100, unit: '₹', prefix: true },
};
const returnSettings = { label: 'Expected annual return', min: -20, max: 30, step: 0.1, sliderStep: 0.1, unit: '%' };
const yearSettings = { label: 'Investment period', min: 1, max: 50, step: 1, sliderStep: 1, unit: 'yr' };
const linkClass = 'text-sm font-medium text-gold-bright underline decoration-gold/50 underline-offset-4 hover:text-bone';
const panelClass = 'min-w-0 rounded-2xl border border-white/13 bg-ink-2 p-5 sm:p-7';

type FieldSettings = {
  label: string;
  min: number;
  max: number;
  step: number;
  sliderStep: number;
  unit: string;
  prefix?: boolean;
};

function fieldValue(raw: string, { min, max, step }: FieldSettings) {
  if (raw.trim() === '') return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) return null;
  const increments = (value - min) / step;
  return Math.abs(increments - Math.round(increments)) < 1e-7 ? value : null;
}

function Field({
  id, raw, settings, interactive, onChange,
}: {
  id: string;
  raw: string;
  settings: FieldSettings;
  interactive: boolean;
  onChange: (raw: string) => void;
}) {
  const { label, min, max, step, unit, prefix } = settings;
  const value = fieldValue(raw, settings);
  const invalid = value === null;
  const display = (number: number) => prefix
    ? rupees.format(number)
    : unit === '%' ? percentage.format(number) + '%' : integer.format(number) + (number === 1 ? ' year' : ' years');
  const rangePosition = min + Math.round(((value ?? min) - min) / settings.sliderStep) * settings.sliderStep;
  const fieldHint = 'Enter ' + display(min) + ' to ' + display(max) + (step === 1 ? ' in whole numbers.' : ', with up to one decimal place.');

  return (
    <div>
      <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <label className="text-sm font-semibold text-bone" htmlFor={id}>{label}</label>
        <div className={'flex min-w-0 max-w-full items-center gap-1.5 rounded-lg border bg-black/25 px-2.5 text-sm font-semibold text-gold-bright focus-within:border-gold-bright ' + (invalid ? 'border-[#ff9a8c]/75' : 'border-white/15')}>
          {prefix && <span aria-hidden="true">{unit}</span>}
          <input
            id={id}
            type="number"
            className={'investment-number min-h-10 min-w-0 bg-transparent text-right tabular-nums text-bone outline-none ' + (prefix ? 'w-20' : 'w-14')}
            value={raw}
            min={min}
            max={max}
            step={step}
            disabled={!interactive}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? id + '-error' : undefined}
            onChange={event => onChange(event.currentTarget.value)}
          />
          {!prefix && <span aria-hidden="true">{unit}</span>}
        </div>
      </div>
      <input
        aria-label={'Adjust ' + label.toLowerCase()}
        aria-valuetext={display(rangePosition)}
        type="range"
        min={min}
        max={max}
        step={settings.sliderStep}
        value={rangePosition}
        disabled={!interactive}
        className="investment-slider block h-6 w-full accent-gold-bright"
        onChange={event => onChange(event.currentTarget.value)}
      />
      <div aria-hidden="true" className="flex justify-between gap-3 text-xs tabular-nums text-mist">
        <span>{display(min)}</span><span>{display(max)}</span>
      </div>
      {invalid && <p id={id + '-error'} className="mt-2 text-xs leading-relaxed text-[#ffb0a4]">{fieldHint}</p>}
    </div>
  );
}

const legend = [
  { key: 'invested', label: 'Contributions', color: 'bg-[#72b8a9]', fill: 'bg-[#72b8a9]/16' },
  { key: 'value', label: 'Projected value', color: 'bg-gold-bright', fill: 'bg-gradient-to-b from-gold-bright/45 to-gold/5' },
] as const;

function Chart({ points, years }: { points: InvestmentPoint[]; years: number }) {
  const last = points[points.length - 1];
  const maximum = Math.max(last.value, last.invested);
  const order = Math.pow(10, Math.floor(Math.log10(maximum / 4)));
  const step = ([1, 2, 2.5, 3, 4, 5, 7.5, 10].find(n => n * order >= maximum / 4) ?? 10) * order;
  const ceiling = step * 4;
  const ticks = [...new Set([0, Math.floor(years / 2), years])];
  const series = last.value < last.invested ? legend : [...legend].reverse();

  function shapes(key: typeof legend[number]['key']) {
    const positions = points.map(point => [point.year / years * 100, (1 - point[key] / ceiling) * 100]);
    const xy = ([x, y]: number[]) => x + '% ' + y + '%';
    const top = positions.map(xy).join(',');
    const bottom = [...positions].reverse().map(([x, y]) => xy([x, Math.min(100, y + 1.3)])).join(',');
    return {
      area: 'polygon(0% 100%,' + top + ',100% 100%)',
      line: 'polygon(' + top + ',' + bottom + ')',
    };
  }

  return (
    <figure className="mt-5">
      <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-bone">Growth over time</h3>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-mist">
          {legend.map(item => <span key={item.key} className="inline-flex items-center gap-1.5"><i aria-hidden="true" className={'h-2 w-2 rounded-sm ' + item.color} />{item.label}</span>)}
        </div>
      </figcaption>
      <div aria-hidden="true" className="grid grid-cols-[minmax(3.75rem,auto)_minmax(0,1fr)] gap-x-2 sm:gap-x-3">
        <div className="relative h-40 text-right text-[10px] tabular-nums text-mist sm:h-48 sm:text-xs">
          {[4, 3, 2, 1, 0].map(i => <span key={i} style={{ top: (4 - i) * 25 + '%' }} className="absolute right-0 -translate-y-1/2 whitespace-nowrap">{formatChartRupees(step * i)}</span>)}
        </div>
        <div className="relative h-40 border-l border-white/13 sm:h-48">
          {[0, 25, 50, 75, 100].map(y => <div key={y} style={{ top: y + '%' }} className="absolute inset-x-0 border-t border-dashed border-white/13" />)}
          {series.map(item => {
            const paths = shapes(item.key);
            return <div key={item.key} className="absolute inset-0">
              <div className={'absolute inset-0 ' + item.fill} style={{ clipPath: paths.area }} />
              <div className={'absolute inset-0 ' + item.color} style={{ clipPath: paths.line }} />
            </div>;
          })}
        </div>
        <div className="relative col-start-2 mt-2 h-5 text-[10px] tabular-nums text-mist sm:text-xs">
          {ticks.map(year => <span key={year} className={'absolute whitespace-nowrap ' + (year === years ? '-translate-x-full' : year > 0 ? '-translate-x-1/2' : '')} style={{ left: (year / years * 100) + '%' }}>Year {year}</span>)}
        </div>
      </div>
    </figure>
  );
}

function RupeeValue({ value }: { value: number }) {
  const groups = rupees.format(value).split(',');
  return <>{groups.map((group, index) => (
    <Fragment key={index}>{group}{index < groups.length - 1 && <>,<wbr /></>}</Fragment>
  ))}</>;
}

function AnnualValues({ points }: { points: InvestmentPoint[] }) {
  return (
    <details className="mt-5 rounded-xl border border-white/12 bg-ink-2">
      <summary className="cursor-pointer px-4 py-4 text-sm font-semibold text-bone hover:text-gold-bright sm:px-5">Year-by-year breakdown</summary>
      <div className="overflow-auto px-4 pb-4 sm:px-5">
        <table className="w-full min-w-[22rem] border-collapse text-left text-xs text-mist sm:text-sm">
          <caption className="sr-only">Projected investment and cumulative contributions by year</caption>
          <thead>
            <tr className="border-y border-white/14 text-bone">
              <th className="py-2 pr-4" scope="col">Year</th>
              <th className="px-2 py-2 text-right" scope="col">Contributions</th>
              <th className="py-2 pl-2 text-right" scope="col">Projected value</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {points.map(point => (
              <tr key={point.year} className="border-b border-white/8">
                <th scope="row" className="py-2 pr-4 font-medium">{point.year}</th>
                <td className="px-2 py-2 text-right">{rupees.format(point.invested)}</td>
                <td className="py-2 pl-2 text-right text-bone">{rupees.format(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function InvestmentCalculator() {
  const [mode, setMode] = useState<InvestmentMode>('sip');
  const [sipAmount, setSipAmount] = useState('5000');
  const [lumpAmount, setLumpAmount] = useState('100000');
  const [returnRate, setReturnRate] = useState('12');
  const [period, setPeriod] = useState('10');
  const [interactive, setInteractive] = useState(false);

  useEffect(() => setInteractive(true), []);

  const isSip = mode === 'sip';
  const amountText = isSip ? sipAmount : lumpAmount;
  const amount = fieldValue(amountText, amountSettings[mode]);
  const rate = fieldValue(returnRate, returnSettings);
  const years = fieldValue(period, yearSettings);
  const points = amount !== null && rate !== null && years !== null ? projectInvestment(mode, amount, rate, years) : null;
  const projected = points?.[points.length - 1];
  const growth = projected ? Math.round(projected.value) - projected.invested : 0;

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_77%_-12%,rgba(168,132,57,.19),transparent_49%),linear-gradient(180deg,#0e1011,#090a0c_65%)] px-4 py-7 text-bone sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-3 border-b border-white/13 pb-4 text-sm text-mist sm:mb-12">
          <a href="/" className="font-semibold text-bone hover:text-gold-bright">Masum Kaji</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Investment calculator</span>
        </nav>
        <header className="mb-7 sm:mb-9">
          <h1 className="max-w-5xl font-display text-[clamp(2.9rem,8vw,6.15rem)] leading-[.93] tracking-wide">
            SIP &amp; Lump Sum <span className="text-gold-bright">Calculator</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist sm:text-base">See how a monthly investment or a one-time deposit could grow over time.</p>
          {isSip && <a href={calculator.path + '#sip-goal'} className={linkClass + ' mt-3 inline-flex min-h-11 items-center'}>Track my SIP goal ↓</a>}
        </header>
        <div className="grid items-stretch gap-4 sm:gap-5 lg:grid-cols-[minmax(18.5rem,.85fr)_minmax(0,1.4fr)]">
          <section aria-labelledby="investment-inputs" className={panelClass}>
            <h2 id="investment-inputs" className="mb-4 text-base font-semibold text-bone">Your investment</h2>
            <fieldset className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/30 p-1">
              <legend className="sr-only">Investment type</legend>
              {([['sip', 'Monthly SIP'], ['lumpSum', 'Lump sum']] as const).map(([key, label]) => (
                <label key={key} className="relative min-w-0">
                  <input type="radio" name="investment-mode" value={key} checked={mode === key} disabled={!interactive} onChange={() => setMode(key)} className="peer sr-only" />
                  <span className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-mist peer-checked:bg-gold-bright peer-checked:text-[#17130b] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-bright">
                    {label}
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="space-y-5">
              <Field id="investment-amount" raw={amountText} settings={amountSettings[mode]} interactive={interactive} onChange={isSip ? setSipAmount : setLumpAmount} />
              <Field id="investment-return" raw={returnRate} settings={returnSettings} interactive={interactive} onChange={setReturnRate} />
              <Field id="investment-period" raw={period} settings={yearSettings} interactive={interactive} onChange={setPeriod} />
            </div>
          </section>
          <section aria-labelledby="investment-result-title" className={panelClass + ' bg-[radial-gradient(ellipse_at_top_right,rgba(217,180,106,.105),transparent_64%),linear-gradient(140deg,#151617,#111316)]'}>
            <h2 id="investment-result-title" className="text-sm font-semibold text-mist">{years === null ? 'Projected investment value' : 'Projected value after ' + years + (years === 1 ? ' year' : ' years')}</h2>
            {points && projected && years !== null ? (
              <>
                <output aria-live="polite" id="investment-result" className="mt-2 block">
                  <strong className="block text-[clamp(2.15rem,5.8vw,4.5rem)] font-semibold leading-[1.05] tracking-[-.06em] tabular-nums text-bone">
                    <RupeeValue value={projected.value} />
                  </strong>
                  <span className="grid grid-cols-2 gap-3 pt-5 sm:gap-4">
                    <span className="rounded-lg border border-white/12 bg-black/18 px-3 py-2.5 sm:px-4">
                      <span className="block text-xs font-medium text-mist">Total invested</span>
                      <strong className="mt-1 block text-base font-semibold tabular-nums text-bone sm:text-xl"><RupeeValue value={projected.invested} /></strong>
                    </span>
                    <span className="rounded-lg border border-white/12 bg-black/18 px-3 py-2.5 sm:px-4">
                      <span className="block text-xs font-medium text-mist">{growth < 0 ? 'Projected loss' : 'Projected gain'}</span>
                      <strong className={'mt-1 block text-base font-semibold tabular-nums sm:text-xl ' + (growth < 0 ? 'text-[#ff9a8c]' : 'text-gold-bright')}>
                        <RupeeValue value={growth} />
                      </strong>
                    </span>
                  </span>
                </output>
                <Chart points={points} years={years} />
              </>
            ) : (
              <p role="status" className="mt-4 text-sm leading-relaxed text-mist">Check the highlighted inputs to see your projection.</p>
            )}
          </section>
        </div>
        {points && <AnnualValues points={points} />}
        {isSip && <SipGoalTracker monthly={amount} rate={rate} />}
        <section className="mt-7 max-w-4xl border-t border-white/12 pt-5 text-sm leading-relaxed text-mist" aria-labelledby="investment-method">
          <h2 id="investment-method" className="mb-1 font-semibold text-bone">How the estimate works</h2>
          <p>Monthly SIP contributions are made at the start of each month. The calculator converts your effective annual return to its monthly equivalent for SIP and compounds lump-sum investments annually. Returns can vary, and the projection excludes taxes, fees and inflation.</p>
        </section>
        <footer className="mt-8 flex flex-wrap gap-5 border-t border-white/12 py-5">
          <a className={linkClass} href="/">Portfolio</a>
          <a className={linkClass} href="/newsletter/">Market Notes</a>
        </footer>
      </div>
    </main>
  );
}
