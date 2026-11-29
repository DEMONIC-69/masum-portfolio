import ContactPage from './components/ContactPage';
import InvestmentCalculator from './components/InvestmentCalculator';
import calculator from './data/investmentCalculator.json';
import KoreaResearch from './components/KoreaResearch';
import koreaNote from './data/koreaNote.json';
import LinksPage from './components/LinksPage';
import NewsletterPage from './components/NewsletterPage';
import ResumePage from './components/ResumePage';
import StoryPage from './components/StoryPage';

export function detailPageFor(pathname: string) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  switch (path) {
    case koreaNote.path.slice(0, -1): return <KoreaResearch />;
    case calculator.path.slice(0, -1): return <InvestmentCalculator />;
    case '/resume': return <ResumePage />;
    case '/newsletter': return <NewsletterPage />;
    case '/links': return <LinksPage />;
    case '/contact': return <ContactPage />;
    case '/ventures/siftmirth': return <StoryPage story="siftmirth" />;
    case '/ventures/monee-forum': return <StoryPage story="monee-forum" />;
    default: return null;
  }
}
