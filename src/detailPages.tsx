import { useState } from 'react';
import MarketSentiment from './components/MarketSentiment';
import ContactPage from './components/ContactPage';
import InvestmentCalculator from './components/InvestmentCalculator';
import AdvancedPlanner from './components/AdvancedPlanner';
import calculator from './data/investmentCalculator.json';
import WeeklyMarketQuestion from './components/WeeklyMarketQuestion';
import weeklyMarket from './data/weeklyMarket.json';
import KoreaResearch from './components/KoreaResearch';
import koreaNote from './data/koreaNote.json';
import LinksPage from './components/LinksPage';
import NewsletterPage from './components/NewsletterPage';
import ResumePage from './components/ResumePage';
import StoryPage from './components/StoryPage';
import AboutPage from './components/AboutPage';

function CalculatorPage() {
  const [simple, setSimple] = useState(false);
  if (simple) return <>
    <div className="bg-ink px-4 pt-4 sm:px-8"><button type="button" className="min-h-11 text-sm text-gold-bright underline" onClick={() => { setSimple(false); window.scrollTo(0, 0); }}>Open advanced planner</button></div>
    <InvestmentCalculator />
  </>;
  return <div onClickCapture={event => {
    const target = event.target as Element;
    if (target.closest('a[href="/sip-calculator/simple/"]')) {
      event.preventDefault(); setSimple(true); window.scrollTo(0, 0);
    }
  }}><AdvancedPlanner /></div>;
}

export function detailPageFor(pathname: string) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  switch (path) {
    case koreaNote.path.slice(0, -1): return <KoreaResearch />;
    case calculator.path.slice(0, -1): return <CalculatorPage />;
    case '/sip-calculator/simple': return <InvestmentCalculator />;
    case weeklyMarket.path.slice(0, -1): return <WeeklyMarketQuestion />;
    case '/market-sentiment': return <MarketSentiment />;
    case '/about': return <AboutPage />;
    case '/resume': return <ResumePage />;
    case '/newsletter': return <NewsletterPage />;
    case '/links': return <LinksPage />;
    case '/contact': return <ContactPage />;
    case '/ventures/siftmirth': return <StoryPage story="siftmirth" />;
    case '/ventures/monee-forum': return <StoryPage story="monee-forum" />;
    default: return null;
  }
}import MarketSentiment from './components/MarketSentiment';
import ContactPage from './components/ContactPage';
import InvestmentCalculator from './components/InvestmentCalculator';
import calculator from './data/investmentCalculator.json';
import WeeklyMarketQuestion from './components/WeeklyMarketQuestion';
import weeklyMarket from './data/weeklyMarket.json';
import KoreaResearch from './components/KoreaResearch';
import koreaNote from './data/koreaNote.json';
import LinksPage from './components/LinksPage';
import NewsletterPage from './components/NewsletterPage';
import ResumePage from './components/ResumePage';
import StoryPage from './components/StoryPage';
import AboutPage from './components/AboutPage';

export function detailPageFor(pathname: string) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  switch (path) {
    case koreaNote.path.slice(0, -1): return <KoreaResearch />;
    case calculator.path.slice(0, -1): return <InvestmentCalculator />;
    case weeklyMarket.path.slice(0, -1): return <WeeklyMarketQuestion />;
    case '/market-sentiment': return <MarketSentiment />;
    case '/about': return <AboutPage />;
    case '/resume': return <ResumePage />;
    case '/newsletter': return <NewsletterPage />;
    case '/links': return <LinksPage />;
    case '/contact': return <ContactPage />;
    case '/ventures/siftmirth': return <StoryPage story="siftmirth" />;
    case '/ventures/monee-forum': return <StoryPage story="monee-forum" />;
    default: return null;
  }
}
