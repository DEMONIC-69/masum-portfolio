import { renderToString } from 'react-dom/server';
import { certifications, currentFocus, libraryItems, marketViews, profile, ventureStudies } from './data/portfolio';
import { detailPageFor } from './detailPages';
import PortfolioPageLinks from './components/PortfolioPageLinks';

// The animated homepage takes over after mount. This reading view also works
// when scripts are slow, blocked, or disabled.
function PortfolioOverview() {
  return (
    <main className="mx-auto max-w-4xl space-y-10 px-6 py-12 text-bone">
      <header id="top" className="space-y-4">
        <h1 className="font-display text-6xl">{profile.displayName}</h1>
        <p className="text-gold-bright">{profile.role}</p>
        <p>{profile.intro}</p>
        <PortfolioPageLinks />
      </header>
      <section id="about">
        <h2 className="font-display text-3xl">About Masum</h2>
        <p>{profile.fullStory}</p>
      </section>
      <section id="now">
        <h2 className="font-display text-3xl">Currently building</h2>
        <ul className="space-y-2">{currentFocus.map(item => <li key={item.title}><strong>{item.title}</strong> — {item.detail}</li>)}</ul>
      </section>
      <section id="ventures">
        <h2 className="font-display text-3xl">Venture case studies</h2>
        {ventureStudies.map(study => (
          <article key={study.name} className="mt-4">
            <h3><a className="text-gold-bright underline" href={study.url}>{study.name}</a></h3>
            <p>{study.summary}</p>
          </article>
        ))}
      </section>
      <section id="journal">
        <h2 className="font-display text-3xl">Market Journal</h2>
        {marketViews.map(view => <article key={view.date + view.title}><h3>{view.url ? <a href={view.url}>{view.title}</a> : view.title}</h3><time>{view.date}</time><p>{view.summary}</p></article>)}
        <a className="text-gold-bright underline" href="/newsletter/">Get Market Notes</a>
      </section>
      <section id="moments">
        <h2 className="font-display text-3xl">Certificates</h2>
        <ul className="space-y-2">{certifications.map(c => <li key={c.link}><a className="text-gold-bright underline" href={c.link}>{c.issuer} · {c.name}</a></li>)}</ul>
      </section>
      <section id="library">
        <h2 className="font-display text-3xl">Masum’s Archive</h2>
        <ul className="space-y-2">{libraryItems.filter(item => item.kind !== 'Quote').map(item => <li key={item.title}>
          {item.url ? <a href={item.url} className="text-gold-bright underline">{item.title}</a> : item.title}
        </li>)}</ul>
        <h3 className="mt-6 font-display text-2xl">Quotes and reflections</h3>
        {libraryItems.filter(item => item.kind === 'Quote').map(item => <article key={item.title}>
          <h4 className="font-semibold">{item.title}</h4>
          <blockquote>{item.description}</blockquote>
        </article>)}
      </section>
    </main>
  );
}

export function renderPage(pathname: string) {
  const page = pathname === '/' ? <PortfolioOverview /> : detailPageFor(pathname);
  if (!page) throw new Error(`No component for ${pathname}`);
  return renderToString(page);
}
