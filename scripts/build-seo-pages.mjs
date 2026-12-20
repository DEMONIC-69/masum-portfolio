import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const root = process.cwd();
const template = await readFile(join(root, 'dist', 'index.html'), 'utf8');
const origin = 'https://masumkaji.tech';
const korea = JSON.parse(await readFile(join(root, 'src/data/koreaNote.json'), 'utf8'));

const calculator = JSON.parse(await readFile(join(root, 'src/data/investmentCalculator.json'), 'utf8'));
const weeklyMarket = JSON.parse(await readFile(join(root, 'src/data/weeklyMarket.json'), 'utf8'));

const pages = [
  {
    url: 'https://masumkaji.tech/market-sentiment/',
    title: 'Live Markets Sentiment | Gold, Nasdaq, Bitcoin & Nifty | Masum Kaji',
    description: 'Explore price-based market sentiment for XAUUSD, Nasdaq, BTCUSD, Nifty and more across intraday, daily, weekly and monthly timeframes.',
    type: 'WebPage',
  },
  {
    url: origin + weeklyMarket.path, title: weeklyMarket.title + ' | Market Notes by Masum Kaji',
    description: weeklyMarket.description, type: 'WebPage', date: weeklyMarket.date,
  },
  {
    url: origin + calculator.path, title: calculator.title + ' | Masum Kaji',
    description: calculator.description, type: 'WebPage', date: calculator.date,
  },
  {
    url: origin + korea.path, title: korea.title + ' | Market Notes by Masum Kaji',
    description: korea.description, type: 'Article', date: korea.date,
    image: { url: origin + korea.poster, caption: 'Korea’s 6.16% sell-off, with the Seoul skyline' },
    video: {
      '@type': 'VideoObject', name: korea.title, description: korea.description,
      thumbnailUrl: origin + korea.poster, uploadDate: korea.date + 'T00:00:00+05:30',
      duration: korea.duration, contentUrl: origin + korea.video, inLanguage: ['hi', 'en', 'ko'],
      caption: { '@type': 'MediaObject', contentUrl: origin + korea.captions, inLanguage: 'hi-Latn' },
    },
  },
  {
    url: 'https://masumkaji.tech/contact/',
    title: 'Contact Masum Kaji | Professional Inquiries & Collaborations',
    description: 'Contact Masum Kaji for professional opportunities, research or media inquiries, business collaborations, interviews, and other thoughtful conversations.',
    type: 'ContactPage',
  },
  {
    url: 'https://masumkaji.tech/about/',
    modified: '2026-11-30',
    title: 'About Masum Kaji | Creator & Emerging Financial Researcher',
    description: 'About Masum Kaji, a Geography student and digital creator who has built online ventures and communities and is developing skills in financial markets and equity research.',
    type: 'ProfilePage',
    image: { url: 'https://masumkaji.tech/assets/masum-kaji-research-analyst.png', caption: 'Masum Kaji, student, digital creator, and emerging financial researcher.' },
    socialImage: 'https://masumkaji.tech/assets/og-image.jpg?v=20261130',
    mainEntity: {
      '@id': 'https://masumkaji.tech/#person',
      '@type': 'Person',
      name: 'Kaji Masum Hossen',
      alternateName: 'Masum Kaji',
      url: origin,
      image: 'https://masumkaji.tech/assets/masum-kaji-research-analyst.png',
      sameAs: [
        'https://www.linkedin.com/in/masum-kaji-543a38266/',
        'https://www.youtube.com/channel/UChOJVfuLnNokDaqri_BbqSQ',
        'https://www.instagram.com/themasumkaji/',
      ],
      description: 'Geography undergraduate and digital creator with experience building online audiences, ventures, and communities; currently developing skills in financial markets and equity research.',
    },
  },
  {
    url: 'https://masumkaji.tech/links/',
    modified: '2026-11-29',
    title: 'Masum Kaji Links | Research Analyst, Markets & TheMasumKaji',
    description: 'Find Masum Kaji’s SIP calculator and goal tracker, Weekly Market Question, leverage calculator, Market Notes newsletter, venture studies, and social profiles.',
    type: 'ProfilePage',
    image: { url: 'https://masumkaji.tech/assets/masum-kaji-research-analyst.png', caption: 'Masum Kaji, research analyst, investor, and creator of TheMasumKaji.' },
  },
  {
    url: 'https://masumkaji.tech/newsletter/',
    title: 'Market Notes Newsletter | Masum Kaji',
    description: 'Subscribe to Masum Kaji’s Market Notes for market briefs, equity research, business lessons, and selected personal finance insights.',
    type: 'WebPage',
  },
  {
    url: 'https://masumkaji.tech/resume/',
    modified: '2026-11-29',
    title: 'Kaji Masum Hossen Resume | Masum Kaji — Research Analyst',
    description: 'Resume of Kaji Masum Hossen (Masum Kaji): Geography undergraduate, independent market researcher, entrepreneur, creator, and self-taught Python and JavaScript developer.',
    type: 'ProfilePage',
  },
  {
    url: 'https://masumkaji.tech/ventures/siftmirth/',
    title: 'Siftmirth — Personalized Gifting Venture Case Study | Masum Kaji',
    description: 'How Masum Kaji built and sold Siftmirth, a one-person AI-assisted personalized gifting venture. Founder-reported revenue, estimated costs, sale, and lessons.',
    type: 'Article',
  },
  {
    url: 'https://masumkaji.tech/ventures/monee-forum/',
    title: 'Monee Forum — YouTube Channel Case Study | Masum Kaji',
    description: 'The documented story of Monee Forum, Masum Kaji’s online income and business education YouTube channel, grown to more than 225,000 subscribers and sold.',
    type: 'Article',
  },
];

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function detailTemplate(page) {
  const pageImage = page.image ? {
    image: { '@type': 'ImageObject', contentUrl: page.image.url, url: page.image.url, caption: page.image.caption },
    primaryImageOfPage: page.image.url,
  } : {};
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': page.type,
    name: page.title,
    description: page.description,
    url: page.url,
    ...(page.date && { datePublished: page.date }),
    ...(page.modified && { dateModified: page.modified }),
    ...(page.video && { video: page.video }),
    ...(page.mainEntity && { mainEntity: page.mainEntity }),
    author: { '@type': 'Person', name: 'Kaji Masum Hossen', alternateName: 'Masum Kaji', url: 'https://masumkaji.tech/' },
    publisher: { '@type': 'Person', name: 'Kaji Masum Hossen', url: 'https://masumkaji.tech/' },
    isPartOf: { '@type': 'WebSite', name: 'Masum Kaji', url: 'https://masumkaji.tech/' },
    ...pageImage,
  });
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const socialImage = page.socialImage ?? page.image?.url;
  const socialTemplate = socialImage ? template
    .replace(/(<meta (?:name="twitter:image"|property="og:image") content=")[^"]*/g, (_, prefix) => prefix + socialImage)
    .replace(/(<meta (?:name="twitter:image:alt"|property="og:image:alt") content=")[^"]*/g, (_, prefix) => prefix + escapeHtml(page.image?.caption ?? page.title))
    : template;
  return socialTemplate
    .replace('<head>', '<head>\n    <base href="/" />')
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/(<meta (?:name="twitter:title"|property="og:title") content=")[^"]*/g, (_, prefix) => prefix + title)
    .replace(/(<meta (?:name="(?:twitter:)?description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + description)
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (_, prefix) => prefix + page.url)
    .replace(/(<meta property="og:type" content=")[^"]*/g, (_, prefix) => prefix + (page.type === 'Article' ? 'article' : 'website'))
    .replace(/<link rel="preload" as="image"[^>]+>/, '')
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?<\/script>/, (_, opening) => opening + schema + '</script>');
}

const renderer = await createServer({
  configFile: false,
  mode: 'production',
  appType: 'custom',
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { renderPage } = await renderer.ssrLoadModule('/src/prerender.tsx');
  for (const page of [null, ...pages]) {
    const pathname = page ? new URL(page.url).pathname : '/';
    const shell = page ? detailTemplate(page) : template;
    const markup = renderPage(pathname);
    const rootTag = page ? '<div id="root" data-prerendered>' : '<div id="root">';
    const html = shell.replace('<div id="root"></div>', () => rootTag + markup + '</div>');
    const output = join(root, 'dist', pathname, 'index.html');
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html);
  }
} finally {
  await renderer.close();
}

console.log(`Prerendered the homepage and ${pages.length} detail pages.`);
