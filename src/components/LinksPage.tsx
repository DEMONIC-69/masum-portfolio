import { profile, ventureStudies } from '../data/portfolio';
import calculator from '../data/investmentCalculator.json';
import korea from '../data/koreaNote.json';
import weeklyMarket from '../data/weeklyMarket.json';
import { SeriesMark } from './Poster';

const icons = {
  poll: <><path d="M4 20h16M6 16v-4m6 4V5m6 11V9" /><circle cx="6" cy="9" r="1" /></>,
  calculator: <><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" /><path d="M8 7h8M8 11h1m5 0h2m-8 4h1m5 0h2m-8 3h1" /></>,
  target: <><circle cx="11" cy="13" r="8" /><circle cx="11" cy="13" r="4" /><path d="m11 13 8-8m-1 1V3m0 3h3" /></>,
  leverage: <><path d="M3 18h18M5 15V9h4v6m2 0V5h4v10m2 0v-4h3v4" /></>,
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  notes: <><path d="M7 3h8l4 4v14H7z" /><path d="M15 3v5h4M10 12h6M10 16h6" /></>,
  resume: <><path d="M7 3h8l4 4v14H7z" /><path d="M15 3v5h4M10 12h6M10 16h6M4 7v14" /></>,
  venture: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V4h8v3M3 12c5 3 13 3 18 0m-9 0v3" /></>,
  film: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3z" /></>,
  contact: <><path d="M4 5h16v12H9l-5 4z" /><path d="M8 10h8M8 13h5" /></>,
  youtube: <><rect x="3" y="5" width="18" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" /></>,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none" /></>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-7m0 3a3 3 0 0 1 6 0v4" /></>,
  email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
};

type LinkCard = {
  label: string;
  detail: string;
  href: string;
  icon: keyof typeof icons;
  featured?: boolean;
  image?: string;
};

type LinkGroup = { id: string; title: string; shortcut: string; links: LinkCard[] };

const groups: LinkGroup[] = [
  {
    id: 'tools', title: 'Interactive tools', shortcut: 'Tools',
    links: [
      { label: 'Live Markets Sentiment', detail: 'Explore market momentum and historical probabilities by timeframe.', href: '/market-sentiment/', icon: 'poll', featured: true },
      { label: weeklyMarket.title, detail: 'Vote on the rupee and return for Friday’s result.', href: weeklyMarket.path, icon: 'poll', featured: true },
      { label: calculator.title, detail: 'Compare monthly SIPs with a one-time investment.', href: calculator.path, icon: 'calculator' },
      { label: 'SIP Goal Tracker', detail: 'Log contributions and see when you could reach your target.', href: calculator.path + '#sip-goal', icon: 'target' },
      { label: 'Leverage Calculator', detail: 'Try a price move and see its effect on your equity.', href: korea.path + '#leverage-calculator-title', icon: 'leverage' },
    ],
  },
  {
    id: 'research', title: 'Research & Market Notes', shortcut: 'Research',
    links: [
      { label: korea.title, detail: 'Watch the research film on the KOSPI sell-off.', href: korea.path, icon: 'film', image: '/media/market-notes/korea/seoul-skyline-card.webp' },
      { label: 'Market Notes', detail: 'Explore the research behind the newsletter.', href: '/newsletter/', icon: 'notes' },
      { label: 'Newsletter signup', detail: 'Get Market Notes by email.', href: '/newsletter/#subscribe', icon: 'email' },
    ],
  },
  {
    id: 'portfolio', title: 'Portfolio & ventures', shortcut: 'Portfolio',
    links: [
      { label: 'Portfolio', detail: 'Explore my research, work and background.', href: '/', icon: 'home' },
      { label: 'About Masum', detail: 'Read my detailed background and answers to common questions.', href: '/about/', icon: 'resume' },
      { label: 'Resume', detail: 'View my experience or download the PDF.', href: '/resume/', icon: 'resume' },
      ...ventureStudies.map(study => ({ label: study.name, detail: study.summary, href: study.url, icon: 'venture' as const })),
    ],
  },
  {
    id: 'connect', title: 'Connect', shortcut: 'Connect',
    links: [
      { label: 'Contact', detail: 'Work inquiries and collaborations.', href: '/contact/', icon: 'contact' },
      { label: 'YouTube', detail: 'Watch TheMasumKaji.', href: profile.links.youtube ?? 'https://www.youtube.com/', icon: 'youtube' },
      { label: 'Instagram', detail: 'Reels and behind the scenes.', href: profile.links.instagram ?? 'https://www.instagram.com/', icon: 'instagram' },
      { label: 'LinkedIn', detail: 'Connect professionally.', href: profile.links.linkedin ?? 'https://www.linkedin.com/', icon: 'linkedin' },
      { label: 'Email', detail: 'Write to me directly.', href: 'mailto:' + profile.email, icon: 'email' },
    ],
  },
];

function DestinationCard({ link }: { link: LinkCard }) {
  const external = link.href.startsWith('https://');
  const surface = link.featured
    ? 'border-gold-bright/55 bg-[linear-gradient(145deg,#393021,#211e19_63%,#171718)]'
    : 'border-white/15 bg-ink-2';
  return (
    <a
      href={link.href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-xl border p-4 text-bone transition-colors hover:border-gold-bright/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-bright sm:p-5 ${surface} ${link.image ? 'min-[350px]:col-span-2' : ''}`}
    >
      {link.image && <>
        <img src={link.image} alt="" width="480" height="711" loading="lazy" className="pointer-events-none absolute inset-y-0 right-0 -z-20 h-full w-[56%] object-cover object-center" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-ink-2 from-40% via-ink-2/90 via-55% to-black/35" />
      </>}
      <span className="mb-5 flex items-start justify-between gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-gold-bright/30 bg-[#20201e] text-gold-bright">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" className="size-5" aria-hidden="true">{icons[link.icon]}</svg>
        </span>
        <span aria-hidden="true" className="text-lg leading-none text-gold-bright motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5">{external ? '↗' : '→'}</span>
      </span>
      <h3 className={`font-display text-[1.6rem] leading-[1.03] tracking-wide sm:text-3xl ${link.image ? 'max-w-[78%]' : ''}`}>{link.label}</h3>
      <p className={`mt-2 text-xs leading-relaxed sm:text-sm ${link.image ? 'max-w-[78%] text-white/85' : 'text-mist'}`}>{link.detail}</p>
      {external && <span className="sr-only">Opens in a new tab</span>}
    </a>
  );
}

export default function LinksPage() {
  return (
    <main className="min-h-screen bg-ink px-4 pb-8 text-bone sm:px-8">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Site navigation" className="flex min-h-14 items-center justify-between gap-4 border-b border-white/12 sm:min-h-16">
          <a href="/" aria-label="Portfolio home" className="inline-flex min-h-11 items-center text-xl"><SeriesMark /></a>
          <a href="/contact/" className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-mist hover:text-gold-bright">Contact Masum <span aria-hidden="true">→</span></a>
        </nav>
        <header className="relative isolate grid grid-cols-[minmax(0,1fr)_clamp(5rem,26vw,14rem)] items-center gap-x-2 overflow-hidden border-b border-white/12 bg-[radial-gradient(ellipse_at_88%_100%,rgba(168,132,57,.18),transparent_47%)] sm:gap-x-6">
          <div className="py-6 sm:py-9">
            <p className="text-xs font-semibold tracking-wide text-gold-bright">{profile.displayName} · TheMasumKaji</p>
            <h1 className="mt-3 font-display text-[clamp(2.8rem,6.7vw,5.8rem)] leading-[.94] tracking-wide">All the <span className="text-gold-bright">important links</span></h1>
          </div>
          <img src="/assets/portrait-288.webp" srcSet="/assets/portrait-144.webp 144w, /assets/portrait-288.webp 288w, /assets/portrait-420.webp 420w" sizes="(min-width: 860px) 224px, 26vw" alt="" width="288" height="250" className="aspect-square w-full self-center justify-self-end rounded-full border border-gold/30 bg-ink-2 object-cover object-bottom sm:aspect-auto sm:max-h-44 sm:self-end sm:rounded-none sm:border-0 sm:bg-transparent sm:object-contain" />
        </header>
        <nav aria-label="Jump to link category" className="mt-3 flex flex-wrap gap-x-2 gap-y-1">
          {groups.map(group => <a key={group.id} href={'/links/#' + group.id} className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-mist underline decoration-white/25 underline-offset-4 hover:text-gold-bright focus-visible:outline-gold-bright first:pl-0">{group.shortcut}</a>)}
        </nav>
        {groups.map(group => <section key={group.id} id={group.id} aria-labelledby={group.id + '-heading'} className="mt-7 scroll-mt-5 sm:mt-10">
          <h2 id={group.id + '-heading'} className="mb-3 font-serif text-3xl leading-tight text-bone sm:mb-4 sm:text-4xl">{group.title}</h2>
          <div className={`grid auto-rows-fr gap-2.5 min-[350px]:grid-cols-2 sm:gap-3 ${group.id === 'connect' ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
            {group.links.map(link => <DestinationCard key={link.href} link={link} />)}
          </div>
        </section>)}
        <footer className="mt-10 border-t border-white/12 pt-5 text-xs text-mist">masumkaji.tech · TheMasumKaji</footer>
      </div>
    </main>
  );
}
