/** Central portfolio data. Keep entries limited to facts Masum has confirmed. */
import koreaNote from './koreaNote.json';
import financeCredentials from './financeCredentials.json';
import { reflectionQuotes } from './quotes';

// The site is served at the custom-domain root, including its nested article routes.
const publicAsset = (path: string) => `/${path.replace(/^\/+/, '')}`;

export type Palette = { from: string; via: string; to: string; accent: string };

export const profile = {
  fullName: 'MASUM KAJI',
  resumeName: 'KAJI MASUM HOSSEN',
  displayName: 'Masum Kaji',
  originalLabel: 'MASUM KAJI',
  role: 'RESEARCH ANALYST • BUSINESS STRATEGIST • FINANCE SPECIALIST',
  tagline: ['RESEARCH ANALYST', 'BUSINESS STRATEGIST', 'FINANCE SPECIALIST'],
  intro: 'I’m a research analyst focused on capital allocation across global assets. I’m also interested in business strategy and how financial education can help young people make more informed decisions.',
  about: 'I started by building digital content, audiences, and online ventures. Now, alongside my Geography degree, I’m developing my understanding of financial markets, equity research, valuation, and business. TheMasumKaji is where I document that learning and share the projects, questions, and ideas shaping my next chapter.',
  fullStory: 'My journey has moved across content creation, coding, entrepreneurship, and markets. I grew Monee Forum to 225K+ subscribers before selling the channel, and built and sold Siftmirth, a personalized gift company. I taught myself Python and JavaScript while creating Discord bots, and I’m now studying Geography at Midnapore City College. Today, I’m developing my research practice around global assets and commodities and documenting the process through TheMasumKaji. Long term, I hope to build a company that creates meaningful work and practical support for people with limited opportunities.',
  location: undefined as string | undefined,
  email: 'masumkaji07@gmail.com',
  links: { linkedin: 'https://www.linkedin.com/in/masum-kaji-543a38266/', youtube: 'https://www.youtube.com/channel/UChOJVfuLnNokDaqri_BbqSQ?sub_confirmation=1', instagram: 'https://www.instagram.com/themasumkaji/' } as { linkedin?: string; github?: string; youtube?: string; instagram?: string },
  resumePdf: publicAsset('kaji-masum-hossen-resume.pdf') as string | undefined,
  portrait: {
    src: publicAsset('assets/portrait-1100.webp'),
    srcSet: `${publicAsset('assets/portrait-420.webp')} 420w, ${publicAsset('assets/portrait-720.webp')} 720w, ${publicAsset('assets/portrait-1100.webp')} 1100w`,
    alt: 'Portrait of Masum Kaji.',
  },
  interests: ['Human behavior', 'Psychology', 'Content creation', 'Leadership', 'Equity research', 'Investing', 'Coding', 'Editing', 'Business', 'Personal finance education'],
};

export type Metric = { value: string; label: string };
export type Project = {
  id: string;
  title: string;
  year: string;
  genre: string;
  logline: string;
  stack: string[];
  build: string[];
  features: string[];
  metrics: Metric[];
  github?: string;
  palette: Palette;
  motif: 'shield' | 'flow' | 'tenants';
};
export const projects: Project[] = [];

export type CurrentFocus = { title: string; status: string; detail: string; signal: string; url?: string };
export const currentFocus: CurrentFocus[] = [
  { title: 'TheMasumKaji', status: 'Personal Brand', detail: 'Documenting the markets journey and creating research-led content.', signal: 'Creator project' },
  { title: 'Equity & Gold Research', status: 'Researching', detail: 'Developing and publishing equity research, gold views, and market observations as they take shape.', signal: 'Research desk' },
  { title: 'Trade Journal', status: 'In progress', detail: 'Recording trade ideas, decisions, reviews, and funded-account milestones when confirmed.', signal: 'Process first' },
  { title: 'Geography & AI', status: 'Learning', detail: 'B.Sc. Geography studies at Midnapore City College, including Basics of AI coursework.', signal: 'Current studies' },
  { title: 'Equity Research Cohort', status: 'Learning', detail: 'Studying company analysis through The Valuation School’s Equity Research Cohort, including financial statements, valuation, sector analysis, annual reports, and research writing.', signal: 'The Valuation School', url: 'https://thevaluationschool.com/erc' },
];

export type VentureStudy = { name: string; url: string; label: string; summary: string; proof: string[]; lessons: string; palette: Palette };
export const ventureStudies: VentureStudy[] = [
  { name: 'Siftmirth', url: '/ventures/siftmirth/', label: 'E-COMMERCE · BUILT & SOLD', summary: 'A personalized gift store built around thoughtful, custom-made products.', proof: ['$375 revenue', '~$195 estimated net profit', 'Sold for $1,000', '2026'], lessons: 'A compact case study of offer creation, customer acquisition, operations, and the decision to sell.', palette: { from: '#20180f', via: '#49351d', to: '#101113', accent: '#d9b46a' } },
  { name: 'Monee Forum', url: '/ventures/monee-forum/', label: 'YOUTUBE · BUILT & SOLD', summary: 'An online income and business education channel grown into a large creator asset.', proof: ['225K+ subscribers', 'Audience-led growth', 'Sold'], lessons: 'A case study in content packaging, consistency, audience growth, and building an asset with an exit in mind.', palette: { from: '#191511', via: '#3b2d1e', to: '#0b0c0e', accent: '#d9b46a' } },
];

export type MarketView = {
  url?: string;
  date: string;
  cadence: 'Daily' | 'Weekly' | 'Monthly';
  market: string;
  title: string;
  summary: string;
  thesis: string;
  evidence: string[];
  scenarios: string[];
  risks: string[];
  sources: { label: string; url: string }[];
  image?: string;
};
// Position logs are clearly identified as personal records, not public trade instructions.
export const marketViews: MarketView[] = [
  {
    date: koreaNote.date, cadence: 'Weekly', market: 'South Korea · KOSPI',
    title: koreaNote.title, summary: koreaNote.description, url: koreaNote.path,
    thesis: 'Index concentration transmitted the chip sell-off. Borrowing amplified the effect on investor equity.',
    evidence: ['The KOSPI closed at 4,697.51 on November 25.', 'Samsung Electronics and SK hynix represented 47.67% of KOSPI market value.'],
    scenarios: ['A 10% fall on a position financed half with debt reduces starting equity by 20%, before costs.'],
    risks: ['The amount of the session decline attributable to forced selling is unknown.'],
    sources: [koreaNote.sources.close, koreaNote.sources.share, koreaNote.sources.reg],
  },
];

export const researchLink = marketViews.length
  ? { href: '/#journal', label: 'Read dated market views' }
  : { href: '/newsletter/', label: 'Get Market Notes' };

export type LibraryItem = {
  kind: 'Book' | 'PDF / Report' | 'Quote' | 'Resource';
  title: string;
  creator?: string;
  date?: string;
  description: string;
  tags: string[];
  url?: string;
  collection?: string;
};
// Add selected items and point url to a file in public/library/ or a trusted external source.
export const libraryItems: LibraryItem[] = [
  { kind: 'Quote', title: 'A personal reminder', creator: 'Personal maxim', description: 'Always trust your instincts; they are never wrong.', tags: ['Reflection', 'Personal principle'] },
  ...reflectionQuotes.map((quote): LibraryItem => ({
    kind: 'Quote', title: quote.title, description: quote.text,
    collection: quote.collection, tags: ['Reflection'],
  })),
  { kind: 'Book', title: 'Don’t Believe Everything You Think', creator: 'Joseph Nguyen · Authors Equity / Simon & Schuster', description: 'A book about overthinking, the role of thought in emotional suffering, and finding more space between thoughts. Added as a selected read; this listing does not imply I have finished it.', tags: ['Reading list', 'Psychology', 'Mindset'], url: 'https://www.simonandschuster.com/books/Dont-Believe-Everything-You-Think-%28Expanded-Edition%29/Joseph-Nguyen/Books-By-Joseph-Nguyen/9798893310153' },
  { kind: 'Book', title: 'Atomic Habits', creator: 'James Clear · Avery / Penguin Random House', description: 'A practical guide to building helpful habits and changing behavior through small, repeatable improvements. Added as a selected read; this listing does not imply I have finished it.', tags: ['Reading list', 'Habits', 'Personal growth'], url: 'https://jamesclear.com/atomic-habits' },
  { kind: 'Resource', title: 'World Monitor', creator: 'World Monitor · official dashboard', description: 'An interactive global intelligence dashboard bringing together attributed news and open-source intelligence feeds with map layers for geopolitics, markets, shipping, aviation, and cyber. Useful for exploring the broader context behind market moves; confirm important information with primary sources.', tags: ['Global context', 'Geopolitics', 'Markets'], url: 'https://www.worldmonitor.app/dashboard' },
  { kind: 'Resource', title: 'Forex Factory Economic Calendar', creator: 'Forex Factory · official calendar', description: 'A filterable calendar of scheduled economic releases and events, organized by currency and expected impact, with actual, forecast, and previous figures where available. Calendar times are approximate and may change; check the displayed time zone.', tags: ['Economic events', 'Forex', 'Macro'], url: 'https://www.forexfactory.com/calendar' },
  { kind: 'PDF / Report', title: 'The Winners Trading Plan', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Trading', 'Planning'], url: publicAsset('library/winners-trading-plan.pdf') },
  { kind: 'PDF / Report', title: 'Fabio IVB Model: The Institutional Protocol', creator: 'Masum Kaji · TheMasumKaji', description: 'Original research guide by Masum Kaji.', tags: ['Research', 'Trading model'], url: publicAsset('library/fabio-ivb-model-institutional-protocol.pdf') },
  { kind: 'PDF / Report', title: 'Psychology of Trading Success', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Trading', 'Psychology'], url: publicAsset('library/psychology-of-trading-success.pdf') },
  { kind: 'PDF / Report', title: 'Crypto Trading Guide', creator: 'Masum Kaji · TheMasumKaji', description: 'Original guide by Masum Kaji.', tags: ['Crypto', 'Trading'], url: publicAsset('library/crypto-trading-guide-masum-kaji.pdf') },
  { kind: 'PDF / Report', title: 'From Zero to Funded', creator: 'Masum Kaji · TheMasumKaji', description: 'Original prop trading guide by Masum Kaji.', tags: ['Prop trading', 'Trading'], url: publicAsset('library/from-zero-to-funded.pdf') },
  { kind: 'PDF / Report', title: '40 Trading Secrets', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Trading', 'Lessons'], url: publicAsset('library/40-trading-secrets-masum-kaji.pdf') },
  { kind: 'PDF / Report', title: 'How to Start Trading', creator: 'Masum Kaji · TheMasumKaji', description: 'Original beginner trading guide by Masum Kaji.', tags: ['Trading', 'Getting started'], url: publicAsset('library/how-to-start-trading.pdf') },
  { kind: 'PDF / Report', title: 'Embarking on Your Trading Journey: The Ultimate Blueprint', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Trading', 'Getting started'], url: publicAsset('library/embarking-on-your-trading-journey.pdf') },
  { kind: 'PDF / Report', title: 'Guide to Liquidity Trading', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Liquidity', 'Trading'], url: publicAsset('library/guide-to-liquidity-trading.pdf') },
  { kind: 'PDF / Report', title: 'The Only Times You Should Ever Day Trade', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Day trading', 'Timing'], url: publicAsset('library/best-times-to-day-trade.pdf') },
  { kind: 'PDF / Report', title: 'Market Structure Mastery', creator: 'Masum Kaji · TheMasumKaji', description: 'Original market structure guide by Masum Kaji.', tags: ['Market structure', 'Trading'], url: publicAsset('library/market-structure-mastery.pdf') },
  { kind: 'PDF / Report', title: 'XAUUSD Strategy: Cheat Sheet', creator: 'Masum Kaji · TheMasumKaji', description: 'Original gold trading guide by Masum Kaji.', tags: ['Gold', 'XAUUSD'], url: publicAsset('library/xauusd-strategy-cheat-sheet.pdf') },
  { kind: 'PDF / Report', title: '$0 to $10,000 a Month', creator: 'Masum Kaji · TheMasumKaji', description: 'Original trading guide by Masum Kaji.', tags: ['Prop trading', 'Trading'], url: publicAsset('library/trading-roadmap-0-to-10000-month.pdf') },
];

export type Achievement = { id: string; title: string; org: string; detail: string; laurel: string; link?: string };
export const achievements: Achievement[] = [
  {
    id: 'tradeify-grand-cup',
    title: 'Grand Cup',
    org: 'Tradeify',
    detail: 'Grew a $50,000 prop account to $54,905.36, a $4,905.36 gain, and ranked #2,360 worldwide in Tradeify’s $1M Grand Cup.',
    laurel: 'WORLD RANK #2,360',
    link: publicAsset('certificates/tradeify-grand-cup.webp'),
  },
  {
    id: 'atlas-funded',
    title: 'One Step Access',
    org: 'Atlas Funded',
    detail: 'Passed the evaluation and received Atlas Funded trader status.',
    laurel: 'EVALUATION PASSED',
    link: publicAsset('certificates/atlas-funded-one-step-certificate.webp'),
  },
  {
    id: 'v-prop-challenge',
    title: 'Challenge Passed',
    org: 'V Prop Trader',
    detail: 'Passed the $1,000 Challenge Phase on 10 January 2026 and advanced to the Evaluation Phase.',
    laurel: 'CHALLENGE PASSED',
    link: publicAsset('certificates/v-prop-challenge-certificate-new.png'),
  },
  {
    id: 'v-prop-evaluation',
    title: 'Evaluation Passed',
    org: 'V Prop Trader',
    detail: 'Passed the V Prop Trader Evaluation Phase on 15 January 2026 and received Verified Prop Trader status.',
    laurel: 'EVALUATION PASSED',
    link: publicAsset('certificates/v-prop-evaluation-certificate.png'),
  },
  {
    id: 'siftmirth',
    title: 'Siftmirth',
    org: 'Business Built & Sold',
    detail: 'Built a personalized gift company, generated $375 in dashboard-recorded revenue, estimated about $195 net profit after approximately $178–$180 in listed costs, and sold the business for $1,000.',
    laurel: 'FOUNDED & SOLD',
    link: publicAsset('certificates/siftmirth-revenue-evidence.webp'),
  },
  {
    id: 'monee-forum',
    title: 'Monee Forum',
    org: 'YouTube Channel • Built & Sold',
    detail: 'Grew an online income and business education channel to 225K+ subscribers, then sold it.',
    laurel: '225K+ SUBSCRIBERS',
    link: publicAsset('certificates/monee-forum-subscriber-evidence.webp'),
  },
];
export type Certification = { issuer: string; name: string; link: string };
export const financeCertificates = financeCredentials.map(c => ({
  issuer: c.issuer,
  name: `${c.title} — ${c.date} · ${c.cpe === null ? 'Certificate of Participation' : c.cpe + ' CPE credits'}`,
  link: c.link,
}));
export const certifications: Certification[] = [
  ...financeCertificates,
  {
    issuer: 'NISM • SEBI',
    name: 'National Financial Literacy Quiz 2026 (Online Round) — Participation, Midnapore City College (UG Category)',
    link: publicAsset('certificates/national-financial-literacy-quiz-2026.pdf'),
  },
  {
    issuer: 'Mahindra Rise • Breath Beings',
    name: 'The Quiet Power Quiz — Participation, 2026',
    link: publicAsset('certificates/quiet-power-quiz-2026.pdf'),
  },
  {
    issuer: 'Atlas Funded',
    name: 'One Step Access — Evaluation Completion',
    link: publicAsset('certificates/atlas-funded-one-step-certificate.webp'),
  },
  {
    issuer: 'V Prop Trader',
    name: 'Trading Challenge — Challenge Phase Passed, 10 January 2026',
    link: publicAsset('certificates/v-prop-challenge-certificate-new.png'),
  },
  {
    issuer: 'V Prop Trader',
    name: 'Trading Evaluation — Evaluation Phase Passed, 15 January 2026',
    link: publicAsset('certificates/v-prop-evaluation-certificate.png'),
  },
  {
    issuer: 'LearnTube.ai • OSB Group',
    name: 'Introduction to Forex Trading — Course Completion, 30 June 2025',
    link: publicAsset('certificates/learntube-forex-trading-certificate.webp'),
  },
];

export type Skill = { name: string; mono: string; note?: string };
export type SkillCategory = { id: string; title: string; subtitle: string; skills: Skill[] };
export const skillCategories: SkillCategory[] = [
  {
    id: 'markets', title: 'Markets', subtitle: 'Research and trading focus', skills: [
      { name: 'Global Markets', mono: 'GM' }, { name: 'Commodity Markets', mono: 'CM' }, { name: 'Capital Allocation', mono: 'CA' }, { name: 'Market Research', mono: 'MR' }, { name: 'Prop Trading', mono: 'PT' },
    ],
  },
  {
    id: 'content', title: 'Content', subtitle: '7 years creating and growing platforms', skills: [
      { name: 'YouTube', mono: 'YT' }, { name: 'Audience Growth', mono: 'AG' }, { name: 'Social Media', mono: 'SM' }, { name: 'Community Operations', mono: 'CO' }, { name: 'Content Strategy', mono: 'CS' },
    ],
  },
  {
    id: 'creative', title: 'Creative', subtitle: 'Video production tools', skills: [
      { name: 'After Effects', mono: 'AE' }, { name: 'Premiere Pro', mono: 'Pr' }, { name: 'Photoshop', mono: 'Ps' }, { name: 'Video Editing', mono: 'VE' },
    ],
  },
  {
    id: 'coding', title: 'Coding', subtitle: '4 years · self-taught', skills: [
      { name: 'Python', mono: 'Py' }, { name: 'JavaScript', mono: 'JS' }, { name: 'Discord Bots', mono: 'DB' }, { name: 'Bot Features', mono: 'BF' }, { name: 'Chat-based Games', mono: 'CG' },
    ],
  },
  {
    id: 'ventures', title: 'Ventures', subtitle: '3 years in sales and entrepreneurship', skills: [
      { name: 'Entrepreneurship', mono: 'EN' }, { name: 'Sales', mono: 'SA' }, { name: 'E-commerce', mono: 'EC' }, { name: 'Community Building', mono: 'CB' }, { name: 'Business Operations', mono: 'BO' },
    ],
  },
];
export const skillEvidence: Record<string, string[]> = {
  'Global Markets': ['3 years exploring global markets'],
  'Commodity Markets': ['1 year focused on commodities'],
  'Capital Allocation': ['Short- and long-term allocation across global assets'],
  'Market Research': ['Research focus: global assets and commodity markets'],
  'Prop Trading': ['Tradeify Grand Cup · Atlas Funded · V Prop Trader'],
  YouTube: ['Monee Forum: 225K+ subscribers · TheMasumKaji: current project'],
  'Audience Growth': ['Monee Forum: 225K+ subscribers · Demonic 69: 12K subscribers'],
  'Social Media': ['Instagram audience: @wifixcastle.ig · 23.5K followers'],
  'Community Operations': ['Co-ran BUNIVERSITY · 8K-member Discord community'],
  'Content Strategy': ['Built and sold a YouTube channel focused on online income and business education'],
  'After Effects': ['Learned and used in editing agency work in 2025'],
  'Premiere Pro': ['Learned and used in editing agency work in 2025'],
  Photoshop: ['Learned and used in editing agency work in 2025'],
  'Video Editing': ['Agency collaboration in 2025'],
  Python: ['Self-taught through Discord bot projects'],
  JavaScript: ['Self-taught through Discord bot projects'],
  'Discord Bots': ['Music and multipurpose bots with management features'],
  'Bot Features': ['Custom utilities and community management tools'],
  'Chat-based Games': ['Built in-chat chess and other games'],
  Entrepreneurship: ['Built and sold Monee Forum and Siftmirth'],
  Sales: ['3 years in sales and entrepreneurship, as reported'],
  'E-commerce': ['Siftmirth personalized gift store'],
  'Community Building': ['Co-ran a Discord community that reached 8K members'],
  'Business Operations': ['Built, operated, and sold a small online business'],
};

export type Education = { school: string; place: string; degree: string; period: string; score: string; currentCourses?: string[] };
export const education: Education[] = [
  {
    school: 'Midnapore City College',
    place: 'Midnapore, West Bengal',
    degree: 'Four-year B.Sc. (Honours), Single Major in Geography',
    period: 'Started 17 Jul 2025 · Expected 2029',
    score: 'Currently studying',
    currentCourses: ['MDC 3: Basics of AI'],
  },
];
export type Experience = { company: string; role: string; place: string; period: string; points: string[] };
export const experience: Experience[] = [];

export type Episode = { code: string; title: string; description: string; tags: string[]; runtime: string; palette: Palette };
export type Season = { number: number; title: string; period: string; synopsis: string; episodes: Episode[] };
const journeyPalette: Palette = { from: '#151719', via: '#302619', to: '#0b0c0e', accent: '#d9b46a' };
export const journeyHighlights: Metric[] = [
  { value: '7 years', label: 'Creating content' },
  { value: '4 years', label: 'Self-taught coding' },
  { value: '3 years', label: 'Global markets' },
  { value: '3 years', label: 'Sales & entrepreneurship' },
  { value: '1 year', label: 'Commodity markets' },
];
export const seasons: Season[] = [
  {
    number: 1,
    title: 'Code & Community',
    period: '2023–2024',
    synopsis: 'A self-taught start: learning by building tools, games, and online communities with friends.',
    episodes: [
      { code: 'S01 E01', title: 'Discord Bots', description: 'Learned Python and JavaScript by building music and multipurpose Discord bots with management tools and custom features.', tags: ['Python', 'JavaScript', 'Discord'], runtime: 'Self-taught · 2023–2024', palette: journeyPalette },
      { code: 'S01 E02', title: 'Games in Chat', description: 'Built interactive chess and other games that people could play directly inside Discord conversations.', tags: ['Bot development', 'Interactive games', 'Community'], runtime: 'Personal builds', palette: journeyPalette },
      { code: 'S01 E03', title: 'BUNIVERSITY', description: 'Co-ran an 8,000-member Discord community with Ryan Willson in 2024, helping operate the community and serve its members.', tags: ['8K members', 'Community operations', 'Co-led'], runtime: '2024', palette: journeyPalette },
    ],
  },
  {
    number: 2,
    title: 'Content & Audiences',
    period: '7 years · ongoing',
    synopsis: 'Built channels and audiences across YouTube and Instagram, learning content creation and growth through hands-on work.',
    episodes: [
      { code: 'S02 E01', title: 'Monee Forum', description: 'Grew an online income and business education YouTube channel to 225K+ subscribers, then sold it.', tags: ['YouTube', '225K+ subscribers', 'Built & sold'], runtime: 'Channel venture', palette: journeyPalette },
      { code: 'S02 E02', title: 'Demonic 69', description: 'Built a Free Fire gaming video channel that reached 12K subscribers.', tags: ['Gaming', 'YouTube', '12K subscribers'], runtime: 'Creator channel', palette: journeyPalette },
      { code: 'S02 E03', title: '@wifixcastle.ig', description: 'Grew an Instagram audience to 23.5K followers.', tags: ['Instagram', '23.5K followers', 'Audience growth'], runtime: 'Creator account', palette: journeyPalette },
    ],
  },
  {
    number: 3,
    title: 'Creative Production',
    period: '2025',
    synopsis: 'Expanded from publishing into production, learning editing tools through work with an editing agency.',
    episodes: [
      { code: 'S03 E01', title: 'Editing Workflows', description: 'Worked with an editing agency and learned video editing with After Effects, Premiere Pro, and Photoshop.', tags: ['After Effects', 'Premiere Pro', 'Photoshop'], runtime: 'Agency work · 2025', palette: journeyPalette },
    ],
  },
  {
    number: 4,
    title: 'Markets & Trading',
    period: '3 years in global markets',
    synopsis: 'Studying global assets and capital allocation, with a growing focus on commodities and a trading journey documented as it develops.',
    episodes: [
      { code: 'S04 E01', title: 'Learning the Markets', description: 'Started with personal capital, completed LearnTube’s Introduction to Forex Trading course, and developed a focus on global assets and commodities.', tags: ['Global assets', 'Forex course', '1 year in commodities'], runtime: 'Ongoing study', palette: journeyPalette },
      { code: 'S04 E02', title: 'Prop Firm Funding', description: 'Secured $25,000+ in live prop-firm funding across FundingPips, FundedNext, SFX Funded, and Goat Funded Trader. Passed both the V Prop Trader Challenge Phase (10 January 2026) and Evaluation Phase (15 January 2026), as well as the Atlas Funded evaluation.', tags: ['$25K+ live funding', 'FundingPips', 'FundedNext', 'SFX Funded', 'Goat Funded Trader', 'V Prop Challenge + Evaluation', 'Atlas Funded'], runtime: '2025–2026', palette: journeyPalette },
      { code: 'S04 E03', title: 'Tradeify Grand Cup', description: 'Reached a $54,905.36 balance on a $50,000 prop account and ranked #2,360 worldwide in the $1M trading competition.', tags: ['Tradeify', '$50K account', 'Ranked #2,360'], runtime: 'Competition result', palette: journeyPalette },
    ],
  },
  {
    number: 5,
    title: 'Building What’s Next',
    period: '2026 · current chapter',
    synopsis: 'Combining study, markets, and entrepreneurship while building TheMasumKaji and working toward a longer-term social-enterprise vision.',
    episodes: [
      { code: 'S05 E01', title: 'Siftmirth', description: 'Built a personalized gift store in 2026, generated $375 in revenue, and sold the business for $1,000.', tags: ['E-commerce', '$375 revenue', 'Sold for $1,000'], runtime: 'Built & sold · 2026', palette: journeyPalette },
      { code: 'S05 E02', title: 'TheMasumKaji', description: 'Current creator project: documenting a learning journey in the markets while building a focused personal platform.', tags: ['YouTube', 'Markets', 'In progress'], runtime: 'Current project', palette: journeyPalette },
      { code: 'S05 E03', title: 'Geography & AI', description: 'Studying a four-year B.Sc. in Geography at Midnapore City College, with Basics of AI among current coursework.', tags: ['B.Sc. Geography', 'Midnapore City College', 'Basics of AI'], runtime: '2025–2029 · in progress', palette: journeyPalette },
      { code: 'S05 E04', title: 'Long-Term Vision', description: 'A future goal is to build a social enterprise that creates jobs and practical financial support for people with limited access to opportunity.', tags: ['Future vision', 'Job creation', 'Social enterprise'], runtime: 'Long-term goal', palette: journeyPalette },
    ],
  },
];

export type TopPick = { label: string; title: string; detail: string; palette: Palette; href?: string };
export const topPicks: TopPick[] = [
  { label: '365 Financial Analyst', title: '34.5 CPE credits', detail: 'Five courses in finance, accounting and Excel · November 2026', palette: journeyPalette, href: '/resume/#finance-courses' },
  { label: 'SEBI / NISM', title: 'Investor awareness', detail: 'Participation certificates from March 2026 and the Level 1 test in November.', palette: journeyPalette, href: '/resume/#investor-awareness' },
  { label: 'BUSINESS BUILT & SOLD', title: 'Siftmirth', detail: '$375 revenue · sold for $1,000', palette: journeyPalette },
  { label: 'TRADEIFY GRAND CUP', title: '#2,360', detail: '$4,905 gain · $1M trading competition', palette: journeyPalette },
  { label: 'CHANNEL BUILT & SOLD', title: 'Monee Forum', detail: '225K+ subscribers · online business education', palette: journeyPalette },
];

export type IntroSlide = { kicker: string; title: string; lines: string[]; chips?: string[] };
export const introSlides: IntroSlide[] = [
  {
    kicker: 'Introduction',
    title: 'Masum Kaji',
    lines: ['Research Analyst • Business Strategist • Finance Specialist', 'Exploring capital allocation, business strategy, and financial education.'],
    chips: ['Research', 'Business', 'Finance'],
  },
  {
    kicker: 'The Builder',
    title: 'Ideas Into Ventures',
    lines: ['Grew Monee Forum to 225K+ subscribers and later sold the channel.', 'Built and sold Siftmirth, a personalized gift company.'],
    chips: ['Content', 'Entrepreneurship', 'Audience growth'],
  },
  {
    kicker: 'The Analyst',
    title: 'Learning The Markets',
    lines: ['Studying global assets and developing a focus on commodities.', 'Documenting research and prop-firm trading milestones through TheMasumKaji.'],
    chips: ['Global assets', 'Commodities', 'Market research'],
  },
  {
    kicker: 'The Mission',
    title: 'Knowledge Creates Options',
    lines: ['I want to help young people learn about money, business, markets, and personal finance.', 'My long-term goal is to build a company that creates meaningful work and practical support.'],
    chips: ['Education', 'Opportunity', 'Long-term vision'],
  },
];

export type ProfileId = 'masum' | 'recruiter' | 'investor' | 'trader';
export type SectionId = 'now' | 'about' | 'journey' | 'ventures' | 'originals' | 'journal' | 'newsletter' | 'library' | 'picks' | 'skills' | 'moments' | 'story';

const order: SectionId[] = ['now', 'about', 'journey', 'ventures', 'originals', 'journal', 'newsletter', 'library', 'picks', 'skills', 'moments', 'story'];
export const viewerProfiles: { id: ProfileId; name: string; blurb: string; color: string; order: SectionId[] }[] = [
  { id: 'masum', name: 'Masum', blurb: 'The full portfolio', color: '#d9b46a', order },
  { id: 'recruiter', name: 'Recruiter', blurb: 'Profile and work first', color: '#d9b46a', order: ['story', 'moments', 'skills', 'ventures', 'now', 'about', 'journey', 'originals', 'journal', 'newsletter', 'library', 'picks'] },
  { id: 'investor', name: 'Investor', blurb: 'Research and allocation first', color: '#b38a3b', order: ['originals', 'journal', 'newsletter', 'library', 'now', 'picks', 'skills', 'journey', 'ventures', 'moments', 'about', 'story'] },
  { id: 'trader', name: 'Trader', blurb: 'Markets and trading first', color: '#e5c886', order: ['now', 'originals', 'journal', 'newsletter', 'library', 'journey', 'picks', 'skills', 'moments', 'ventures', 'about', 'story'] },
];

const neutral: Palette = { from: '#111316', via: '#27251f', to: '#090a0c', accent: '#d9b46a' };
export const sectionMeta: Record<SectionId, { nav: string; card: string; meta: string; palette: Palette }> = {
  now: { nav: 'Now', card: 'Currently Building', meta: 'Live priorities and research focus', palette: neutral },
  about: { nav: 'About', card: 'About Masum', meta: 'Research Analyst • Business Strategist • Finance Specialist', palette: neutral },
  journey: { nav: 'Journey', card: 'My Journey', meta: 'Background and milestones', palette: neutral },
  ventures: { nav: 'Ventures', card: 'Venture Case Studies', meta: 'Businesses built and sold', palette: neutral },
  originals: { nav: 'Research', card: 'Research & Ideas', meta: 'Market analysis and research notes', palette: neutral },
  journal: { nav: 'Market Views', card: 'Market Journal', meta: 'Daily, weekly, and monthly research', palette: neutral },
  newsletter: { nav: 'Newsletter', card: 'Market Notes', meta: 'Research updates by email', palette: neutral },
  library: { nav: 'Archive', card: 'Masum’s Archive', meta: 'Books, PDFs, quotes, and useful resources', palette: neutral },
  picks: { nav: 'Highlights', card: 'Highlights', meta: 'Selected highlights', palette: neutral },
  skills: { nav: 'Skills', card: 'My Skills', meta: 'Skills and tools', palette: neutral },
  moments: { nav: 'Milestones', card: 'Milestones', meta: 'Achievements and credentials', palette: neutral },
  story: { nav: 'Profile', card: 'Profile', meta: 'Profile details', palette: neutral },
};
