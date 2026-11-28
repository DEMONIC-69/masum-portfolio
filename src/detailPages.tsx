import ContactPage from './components/ContactPage';
import LinksPage from './components/LinksPage';
import NewsletterPage from './components/NewsletterPage';
import ResumePage from './components/ResumePage';
import StoryPage from './components/StoryPage';

export function detailPageFor(pathname: string) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  switch (path) {
    case '/resume': return <ResumePage />;
    case '/newsletter': return <NewsletterPage />;
    case '/links': return <LinksPage />;
    case '/contact': return <ContactPage />;
    case '/ventures/siftmirth': return <StoryPage story="siftmirth" />;
    case '/ventures/monee-forum': return <StoryPage story="monee-forum" />;
    default: return null;
  }
}
