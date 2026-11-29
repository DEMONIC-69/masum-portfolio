import { useRef, type MouseEvent, type ReactNode } from 'react';
import note from '../data/koreaNote.json';
import LeverageExplorer from './LeverageExplorer';

const link = 'text-gold-bright underline decoration-gold/50 underline-offset-4 hover:text-bone';
const sections = [
  ['session', 'Three trading sessions'],
  ['chips', 'Two chipmakers'],
  ['leverage', 'The ₹100 loan'],
  ['margin', 'When brokers sell'],
  ['exposure', 'Borrowing across Korea'],
  ['policy', 'The regulatory response'],
] as const;

function Source({ id }: { id: keyof typeof note.sources }) {
  const source = note.sources[id];
  return <a className={link} href={source.url}>{source.label}</a>;
}

function Section({ index, children }: { index: number; children: ReactNode }) {
  const [id, title] = sections[index];
  return <section id={id} aria-labelledby={id + '-title'} className="scroll-mt-8 space-y-5 border-t border-white/12 py-9">
    <h2 id={id + '-title'} className="font-display text-4xl tracking-wide text-bone sm:text-5xl">{title}</h2>
    {children}
  </section>;
}

function DataTable({ caption, headings, rows }: { caption: string; headings: string[]; rows: string[][] }) {
  return <div className="overflow-x-auto">
    <table className="w-full border-collapse text-left text-sm leading-snug text-bone tabular-nums sm:text-base">
      <caption className="pb-3 text-left text-sm text-mist">{caption}</caption>
      <thead><tr className="border-y border-gold/40 text-gold-bright">{headings.map(h => <th key={h} scope="col" className="px-2 py-3 font-semibold sm:px-3">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([first, ...rest]) => <tr key={first} className="border-b border-white/10 even:bg-white/[.025]">
        <th className="px-2 py-3 font-medium sm:px-3" scope="row">{first}</th>{rest.map((v,i) => <td key={i} className="px-2 py-3 sm:px-3">{v}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

function Episode() {
  const video = useRef<HTMLVideoElement>(null);
  function seek(event: MouseEvent<HTMLAnchorElement>, start: number) {
    if (!video.current || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const player = video.current;
    player.currentTime = start;
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: 'center' });
    void player.play().catch(() => { /* Native playback controls remain available. */ });
  }
  return <section id="watch" aria-label="Watch the Korea research episode" className="mt-8">
    <video ref={video} controls playsInline preload="none" poster={note.poster} width="1280" height="720" aria-label={note.title} className="aspect-video w-full rounded-lg border border-white/15 bg-black">
      <source src={note.video} type="video/mp4" />
      <track kind="captions" srcLang="hi-Latn" label="Hinglish (Roman script)" src={note.captions} />
      <a href={note.video}>Open the MP4</a>
    </video>
    <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-mist sm:text-sm">
      <p>Original Korean broadcast audio, followed by synthetic Hinglish narration. Roman-script captions available.</p>
      <a className={link} href={note.video}>Open video file</a>
    </div>
    <details className="mt-5 border-y border-white/12">
      <summary className="cursor-pointer py-4 font-semibold text-bone">Episode chapters</summary>
      <ol className="grid gap-2 pb-5 text-sm sm:grid-cols-2 lg:grid-cols-3">{note.chapters.map(({start, title}) => <li key={title}>
        <a className="inline-flex gap-3 py-1 text-mist hover:text-bone" href={note.video + '#t=' + start} onClick={e => seek(e,start)}>
          <span className="font-mono tabular-nums text-gold-bright">{Math.floor(start/60)}:{String(Math.floor(start%60)).padStart(2,'0')}</span>{title}
        </a>
      </li>)}</ol>
    </details>
  </section>;
}

export default function KoreaResearch() {
  return <main className="min-h-screen bg-ink px-5 py-6 text-bone sm:px-8 sm:py-10">
    <div className="mx-auto max-w-6xl">
      <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-3 border-b border-white/12 pb-5 text-sm text-mist">
        <a className="font-semibold text-bone hover:text-gold-bright" href="/">Masum Kaji</a><span aria-hidden>/</span><a className="hover:text-gold-bright" href="/newsletter/">Market Notes</a><span aria-hidden>/</span><span aria-current="page">South Korea</span>
      </nav>
      <article>
        <header className="max-w-5xl">
          <p className="text-sm font-semibold text-gold-bright">Equity research · South Korea</p>
          <h1 className="mt-3 max-w-4xl text-balance font-display text-5xl leading-[.98] tracking-wide sm:text-7xl lg:text-8xl">{note.title}</h1>
          <p className="mt-5 max-w-3xl font-serif text-xl leading-relaxed text-bone/90 sm:text-2xl">Samsung Electronics and SK hynix made up nearly half of Korea’s main stock market. When both fell on November 25, the KOSPI lost 308.52 points. For investors who borrowed to buy shares, the percentage loss on their own money could be much larger.</p>
          <p className="mt-4 text-sm text-mist">By <a className={link} href="/">Masum Kaji</a> · <time dateTime={note.date}>November 29, 2026</time> · 9 min 46 sec video</p>
        </header>
        <Episode />
        <div className="mt-8 grid items-start gap-x-12 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <nav aria-label="In this research note" className="mb-4 lg:sticky lg:top-8">
            <h2 className="mb-3 text-sm font-semibold text-gold-bright">In this research note</h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-mist lg:block lg:space-y-3">{sections.map(([id,title]) => <li key={id}><a className="hover:text-bone hover:underline" href={note.path + '#' + id}>{title}</a></li>)}</ul>
          </nav>
          <div className="min-w-0 max-w-3xl text-base leading-[1.8] text-mist sm:text-lg">
            <Section index={0}>
              <p>The episode opens on Seoul Economic TV commentator Kim Ah-hyun trying to finish a live market report. She later connected her reaction to stories she had heard from people carrying losses. The market data explain the scale of that day’s move. <Source id="anchor" /></p>
              <p>On Wednesday, November 25, the KOSPI closed at <strong className="text-bone">4,697.51</strong>, down 308.52 points. At 9:08 a.m. in Seoul, Korea Exchange activated a sell-side sidecar. It paused program sell orders for five minutes while ordinary share trading continued. <Source id="close" /></p>
              <DataTable caption="KOSPI closing levels and changes from the preceding session, November 2026." headings={['Session','Close (points)','Daily change']} rows={[
                ['Tue, Nov 24','5,006.03','Prior close for comparison'],['Wed, Nov 25','4,697.51','−6.16%'],['Thu, Nov 26','4,711.29','+0.29%'],['Fri, Nov 27','4,915.68','+4.34%'],
              ]} />
              <p>Friday’s 4.34% rebound started from Thursday’s close. It left the KOSPI 90.35 points, or 1.80%, below Tuesday. The two daily percentages have different starting values. <Source id="close" /> · <Source id="thursday" /> · <Source id="rebound" /></p>
            </Section>
            <Section index={1}>
              <p>Samsung Electronics fell <strong className="text-bone">9.87%</strong> and SK hynix fell <strong className="text-bone">11.05%</strong> on November 25. Together they represented 47.67% of KOSPI market capitalization at that day’s close. In an index weighted by market value, a move in either company carries much more weight than the same percentage move in a small constituent. <Source id="close" /> · <Source id="share" /></p>
              <figure className="rounded-lg border border-white/12 bg-ink-2 p-5">
                <figcaption className="text-sm text-bone">Share of KOSPI market value at the November 25 close</figcaption>
                <div aria-hidden="true" className="my-4 h-5 overflow-hidden rounded-sm bg-[#53565b]"><div className="h-full w-[47.67%] bg-gold-bright" /></div>
                <div className="flex flex-wrap justify-between gap-2 text-sm"><span className="text-gold-bright">Samsung Electronics + SK hynix · 47.67%</span><span>All other companies · 52.33%</span></div>
              </figure>
              <p>Both companies supply memory chips. Spending on AI servers raises expectations for high-bandwidth memory sales. A change in the outlook for chip demand, supply or future prices can therefore change earnings estimates for both firms at once. Reporting on the sell-off also identified foreign selling and uncertainty over US tariffs. The closing weights alone cannot establish how much of the day’s index loss each factor caused. <Source id="ai" /> · <Source id="close" /></p>
            </Section>
            <Section index={2}>
              <p>Suppose an investor puts up ₹100 and borrows another ₹100 to buy ₹200 of shares. The broker is owed ₹100 as prices move. The investor owns whatever remains after that debt is repaid. Rupees are used here to make the arithmetic easy to follow.</p>
              <DataTable caption="Illustrative 2× position. Interest, fees and any earlier forced sale are excluded." headings={['Stock move','Shares worth','Loan','Equity left','Equity return']} rows={[
                ['0%','₹200','₹100','₹100','0%'],['−10%','₹180','₹100','₹80','−20%'],['−30%','₹140','₹100','₹40','−60%'],['−50%','₹100','₹100','₹0','−100%'],
              ]} />
              <p>At ₹180, selling the shares and repaying the loan leaves ₹80. The ₹20 loss is 10% of the original position and 20% of the investor’s starting capital. The same arithmetic magnifies a gain, while interest continues to accrue on the loan.</p>
              <LeverageExplorer />
            </Section>
            <Section index={3}>
              <p>A broker can ask for more collateral while the investor still has equity. At a 140% maintenance threshold, ₹100 of borrowing needs ₹140 of eligible collateral. A 30% decline takes the original ₹200 position exactly to that threshold, with ₹40 of equity left. A further fall to ₹135 creates a ₹5 collateral shortfall even though the investor still has ₹35 of equity.</p>
              <p>If the investor cannot meet a margin call within the allowed time, the broker may sell shares. Many accounts holding the same stocks can reach their thresholds together. If buyers are scarce, those sales can push prices lower and bring more accounts into shortfall. That mechanism can deepen a decline. The session figures do not tell us how many points of the November 25 fall came from forced selling. <Source id="reg" /> · <Source id="thursday" /></p>
            </Section>
            <Section index={4}>
              <DataTable caption="Korean market exposure at end-June 2026, compared with end-2016. Amounts in trillion Korean won." headings={['Measure','End-2016','End-June 2026','Growth multiple']} rows={[
                ['Outstanding margin loans','₩6.7tn','₩36.7tn','5.5×'],['Leveraged ETF net assets','₩3.0tn','₩39.4tn','13.1×'],
              ]} />
              <p>The Korea Capital Market Institute’s August research describes two different exposures. The loan balance measures investor borrowing. ETF net assets measure money held in leveraged funds, which may rebalance their positions to meet daily targets. Adding the rows would mix debt with fund assets. Both figures predate the November sell-off and neither measures the amount liquidated that day. <Source id="debt" /></p>
            </Section>
            <Section index={5}>
              <p>Before the November 25 session, South Korea’s Financial Supervisory Service gave brokerages temporary flexibility over the usual 140% collateral maintenance requirement. The measure ran from <strong className="text-bone">November 9, 2026 through January 31, 2027</strong>, as announced. Implementation differed by broker. Mirae Asset, for example, lowered its domestic-stock maintenance ratio to 130% for eligible positions. Borrowers still owed the loan. <Source id="reg" /></p>
              <p>The two numbers an investor could usefully check on November 25 were the weight of the largest holdings and the price at which their own broker could require more collateral. The first explains why two stocks could move an entire index. The second determines how much room an investor has to wait for a rebound.</p>
            </Section>
            <details className="mb-10 border-y border-white/12 py-4 text-sm leading-relaxed">
              <summary className="cursor-pointer font-semibold text-bone">Footage and image credits</summary>
              <p className="mt-3">Opening footage from Seoul Economic TV, excerpted by Mothership. Seoul skyline and poster adapted from <a className={link} href="https://commons.wikimedia.org/wiki/File:Skyline_of_Yeouido,_a_prominent_finance_district_in_Seoul.jpg">S h y numis</a>. Server photograph by <a className={link} href="https://commons.wikimedia.org/wiki/File:NOIRLab_HQ_Server_Racks_(6V6A0395-CC).jpg">NOIRLab/NSF/AURA/T. Slovinský</a>. Both photographs are licensed under <a className={link} href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The <a className={link} href="https://commons.wikimedia.org/wiki/File:Dan_Hutcheson_CEO_of_VLSI_Research_holds_a_450mm_silicon_wafer.jpg">wafer photograph by Intel Free Press</a> is licensed under <a className={link} href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>. Photographs were cropped for the episode.</p>
            </details>
          </div>
        </div>
      </article>
      <footer className="flex flex-wrap justify-between gap-4 border-t border-white/12 py-6 text-sm"><a href="/newsletter/" className={link}>Get Market Notes by email</a><a href="/#journal" className={link}>Market Journal</a></footer>
    </div>
  </main>;
}
