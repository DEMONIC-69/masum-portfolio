import calculator from '../data/investmentCalculator.json';
import weeklyMarket from '../data/weeklyMarket.json';

const pages = [
  ['Live Markets Sentiment', '/market-sentiment/'],
  ['About Masum', '/about/'],
  ['Resume', '/resume/'],
  ['Market Notes', '/newsletter/'],
  [weeklyMarket.title, weeklyMarket.path],
  ['SIP Calculator', calculator.path],
  ['Siftmirth', '/ventures/siftmirth/'],
  ['Monee Forum', '/ventures/monee-forum/'],
  ['Contact', '/contact/'],
  ['All links', '/links/'],
];

export default function PortfolioPageLinks() {
  return (
    <nav aria-label="Portfolio pages" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-mist">
      {pages.map(([label, href]) => (
        <a key={href} href={href} className="underline decoration-gold/45 underline-offset-4 hover:text-gold-bright">{label}</a>
      ))}
    </nav>
  );
}
