import { profile, ventureStudies } from '../data/portfolio';
import { SeriesMark } from './Poster';

const faq = [
  {
    question: 'What do you do at 20, and how do you earn a living?',
    answer: 'I am a B.Sc. Geography student focused on building skills and experience. I am not currently earning a consistent regular income. I have had occasional, variable income from digital ventures I built and sold and from trading activity; it is not a steady salary or guaranteed passive income.',
  },
  {
    question: 'What does a typical day look like for you?',
    answer: 'Most days combine college, independent study, financial and business research, and practical skill-building. I also work on content for YouTube and Instagram, explore digital business ideas, and make time for fitness and strength training.',
  },
  {
    question: 'What are you studying now?',
    answer: 'I am studying for a B.Sc. in Geography while developing my knowledge of financial markets, equity research, valuation, and business. I am preparing for CFA studies, completing finance courses, and learning company analysis through The Valuation School’s Equity Research Cohort.',
  },
  {
    question: 'How much experience do you have in finance?',
    answer: 'I am at the start of my finance and equity research journey. I study markets and company analysis through coursework, structured learning, and independent research. My seven-plus years of experience are in digital content and audience-building, not seven years of professional finance work.',
  },
  {
    question: 'What have you built so far?',
    answer: 'My projects include Monee Forum, a YouTube channel I grew to more than 225,000 subscribers and later sold; Siftmirth, a personalized gifting business I built and sold; and WiFixcastle University, an online education project. Each gave me practical experience with digital products, content, distribution, and business operations.',
  },
  {
    question: 'What was Monee Forum?',
    answer: 'Monee Forum was a YouTube channel about online income and business education. I grew it to more than 225,000 subscribers, earned a YouTube Silver Play Button, and later sold the channel. Building it taught me about content strategy, audience development, packaging, and operating a creator-led asset.',
  },
  {
    question: 'What was WiFixcastle University?',
    answer: 'WiFixcastle University was an online education project where I worked on a digital learning platform and course-based business ideas. It helped me learn about positioning, marketing educational content, online communities, and the work required to turn an idea into an operating project.',
  },
  {
    question: 'Have you built or managed online communities?',
    answer: 'Yes. I have built and managed Discord communities, including one that reached approximately 8,000 members. I learned through hands-on work in community setup, member engagement, growth, and helping people connect around shared interests.',
  },
  {
    question: 'What kind of work are you open to?',
    answer: 'I am open to thoughtful opportunities and collaborations in content strategy, audience development, digital communities, business research, and early-stage digital projects. I bring hands-on creator and venture experience, and I am continuing to build my financial analysis skills.',
  },
  {
    question: 'What are you working toward?',
    answer: 'I want to combine my experience building digital audiences and ventures with stronger financial, analytical, and strategic skills. Over time, I hope to build a useful business of my own and share practical learning about markets, money, and entrepreneurship.',
  },
];

const panel = 'rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-7';
const linkClass = 'inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-bone transition hover:border-gold-bright/60 hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-bright';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-ink text-bone">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <nav aria-label="Site navigation" className="flex min-h-16 items-center justify-between gap-4 border-b border-white/10">
          <a href="/" aria-label="Masum Kaji portfolio home" className="inline-flex min-h-11 items-center"><SeriesMark /></a>
          <div className="flex flex-wrap justify-end gap-2">
            <a href="/resume/" className={linkClass}>Resume</a>
            <a href="/contact/" className={linkClass}>Contact</a>
          </div>
        </nav>

        <nav aria-label="Breadcrumb" className="pt-5 text-xs text-smoke">
          <ol className="flex items-center gap-2">
            <li><a href="/" className="underline decoration-white/20 underline-offset-4 transition hover:text-gold-bright">Home</a></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-mist">About Masum Kaji</li>
          </ol>
        </nav>

        <header className="grid gap-8 border-b border-white/10 py-10 sm:py-16 lg:grid-cols-[1.2fr_.8fr] lg:items-center lg:gap-14">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.3em] text-gold-bright">About · TheMasumKaji</p>
            <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[.94] tracking-wide sm:text-7xl">MASUM KAJI<span className="text-gold-bright">.</span></h1>
            <p className="mt-5 max-w-2xl font-serif text-2xl italic leading-relaxed text-bone/90">A Geography student, digital builder, and emerging financial researcher.</p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-mist">My path so far has moved through content creation, online communities, and small digital ventures. I am now bringing that builder’s perspective to the study of markets, equity research, and business.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#questions" className={`${linkClass} border-gold/45 text-gold-bright`}>Explore the FAQs <span className="ml-2" aria-hidden="true">↓</span></a>
              <a href="/ventures/monee-forum/" className={linkClass}>See a project case study <span className="ml-2" aria-hidden="true">↗</span></a>
            </div>
          </div>
          <figure className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-gold/20 bg-[radial-gradient(80%_60%_at_50%_30%,#29251b,#111316_60%,#090a0c)] lg:mx-0 lg:justify-self-end">
            <img src={profile.portrait.src} srcSet={profile.portrait.srcSet || undefined} sizes="(max-width: 1024px) 85vw, 360px" alt={profile.portrait.alt} width="420" height="525" className="aspect-[4/5] w-full object-contain object-bottom" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-5 pb-5 pt-14">
              <p className="text-[9px] font-bold uppercase tracking-[.25em] text-gold-bright">Student · Creator · Builder</p>
              <p className="mt-1 font-display text-2xl">{profile.displayName}</p>
            </figcaption>
          </figure>
        </header>

        <section aria-labelledby="current-chapter" className="grid gap-5 border-b border-white/10 py-10 sm:py-14 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.26em] text-gold-bright">Right now</p>
            <h2 id="current-chapter" className="mt-3 max-w-md font-display text-3xl leading-tight sm:text-4xl">Building my next chapter with honesty and intent.</h2>
          </div>
          <div className={`${panel} border-gold/20`}>
            <p className="text-sm leading-7 text-mist">I am completing my Geography degree while learning financial markets, company research, valuation, and business. I am also preparing for CFA studies and completing additional finance courses. My goal is to build real capability over time and show the work behind that progress.</p>
            <a href="https://thevaluationschool.com/erc" target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-gold-bright underline decoration-gold/50 underline-offset-4 hover:text-bone">The Valuation School · Equity Research Cohort <span aria-hidden="true">↗</span></a>
          </div>
        </section>

        <section aria-labelledby="experience-heading" className="border-b border-white/10 py-10 sm:py-14">
          <div className="mb-6 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[.26em] text-gold-bright">Experience built by doing</p>
            <h2 id="experience-heading" className="mt-3 font-display text-3xl sm:text-4xl">Projects that shaped how I think.</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">These are creator and business projects, not claims of established finance credentials.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {ventureStudies.map((venture) => (
              <article key={venture.name} className={`${panel} transition-colors hover:border-gold/40`}>
                <p className="text-[9px] font-bold uppercase tracking-[.22em] text-gold-bright">{venture.label}</p>
                <h3 className="mt-3 font-display text-3xl">{venture.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{venture.summary}</p>
                <ul className="mt-5 flex flex-wrap gap-2">{venture.proof.map((fact) => <li key={fact} className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[10px] font-medium text-bone/85">{fact}</li>)}</ul>
                <a href={venture.url} className="mt-5 inline-flex min-h-11 items-center text-xs font-semibold text-gold-bright underline decoration-gold/50 underline-offset-4 hover:text-bone">Read the project story <span className="ml-2" aria-hidden="true">↗</span></a>
              </article>
            ))}
            <article className={panel}>
              <p className="text-[9px] font-bold uppercase tracking-[.22em] text-gold-bright">Online education · built</p>
              <h3 className="mt-3 font-display text-3xl">WiFixcastle University</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">An online education project where I explored course-based digital products, positioning, content marketing, and community-led learning.</p>
              <p className="mt-5 text-xs leading-relaxed text-smoke">I describe this as an operating project from my own experience; no audience or revenue figures are claimed here.</p>
            </article>
            <article className={panel}>
              <p className="text-[9px] font-bold uppercase tracking-[.22em] text-gold-bright">Audience & community</p>
              <h3 className="mt-3 font-display text-3xl">Learning how people connect.</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">Across creator projects, I have reported roughly 300,000 subscribers and around 100,000 social followers, earned a YouTube Silver Play Button, and built Discord communities reaching approximately 8,000 members.</p>
              <p className="mt-5 text-xs leading-relaxed text-smoke">Audience totals are approximate and describe past creator projects; they are not a measure of current reach.</p>
            </article>
          </div>
        </section>

        <section aria-labelledby="principles-heading" className="grid gap-5 border-b border-white/10 py-10 sm:py-14 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.26em] text-gold-bright">What I bring</p>
            <h2 id="principles-heading" className="mt-3 font-display text-3xl sm:text-4xl">Curiosity, execution, and a research habit.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['Audience building', 'Content planning, distribution, creator operations, and learning from audience response.'],
              ['Digital ventures', 'Testing ideas, shaping offers, and understanding the practical work behind small online businesses.'],
              ['Community work', 'Setting up spaces, supporting engagement, and helping people connect around shared goals.'],
              ['Research in progress', 'Building disciplined habits for market study, company analysis, source checking, and clear communication.'],
            ].map(([title, body]) => <article key={title} className={panel}><h3 className="font-semibold text-bone">{title}</h3><p className="mt-2 text-sm leading-relaxed text-mist">{body}</p></article>)}
          </div>
        </section>

        <section id="questions" aria-labelledby="faq-heading" className="py-10 sm:py-14">
          <div className="mb-7 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[.26em] text-gold-bright">More about me</p>
            <h2 id="faq-heading" className="mt-3 font-display text-3xl sm:text-4xl">Questions I’m often asked.</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">Straight answers about my experience, what I’m learning, and what I hope to build next.</p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {faq.map((item, index) => (
              <details key={item.question} open={index === 0} className="group rounded-2xl border border-white/10 bg-[#101113] p-5 transition-colors open:border-gold/40 sm:p-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                  <span className="font-semibold leading-relaxed text-bone">{item.question}</span>
                  <span aria-hidden="true" className="mt-0.5 shrink-0 font-light text-gold-bright transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-7 text-mist">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="flex flex-col gap-4 border-t border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-smoke">Masum Kaji · TheMasumKaji</p>
          <nav aria-label="More pages" className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-mist">
            <a href="/resume/" className="hover:text-gold-bright">Resume</a>
            <a href="/ventures/siftmirth/" className="hover:text-gold-bright">Siftmirth</a>
            <a href="/contact/" className="hover:text-gold-bright">Contact</a>
            <a href="/links/" className="hover:text-gold-bright">All links</a>
          </nav>
        </footer>
      </div>
    </main>
  );
}
