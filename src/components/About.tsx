import { motion } from 'framer-motion';
import { profile, seasons } from '../data/portfolio';
import { EASE, SectionHeading, Tilt } from './fx';

const aboutFaq = [
  {
    question: 'What do you do at 20, and how do you earn a living?',
    answer: 'I am a B.Sc. Geography student building my knowledge of financial markets, equity research, valuation, business, and entrepreneurship. I have earned occasional, variable income through digital ventures I built and sold, as well as trading activity, but I am not currently earning a consistent regular income. My focus is learning, building useful skills, and developing my next project.',
  },
  {
    question: 'What are you studying right now?',
    answer: 'Alongside my Geography degree, I study financial markets, company research, valuation, and market analysis through independent study and structured courses. I am preparing for the CFA program, completing finance coursework, and learning equity research through The Valuation School’s Equity Research Cohort.',
  },
  {
    question: 'What businesses and projects have you built?',
    answer: 'I built and sold Monee Forum, a YouTube channel that grew to more than 225,000 subscribers, and Siftmirth, a personalized gifting business. I also built WiFixcastle University, an online education project, and have worked on other digital media and business ideas. These projects taught me about content, distribution, audience needs, operations, and testing business models.',
  },
  {
    question: 'How much experience do you have creating content?',
    answer: 'I have more than seven years of experience building digital content and audiences. Across projects, I have reported roughly 300,000 subscribers and around 100,000 social followers, and earned a YouTube Silver Play Button. Those figures describe my creator work; they are not years of professional finance experience.',
  },
  {
    question: 'Have you managed online communities?',
    answer: 'Yes. I have built and managed Discord communities, including one that reached approximately 8,000 members. My experience includes community setup, growth, engagement, and helping members connect around shared interests.',
  },
  {
    question: 'What kind of work or collaboration are you open to?',
    answer: 'I am open to thoughtful collaborations involving content strategy, audience development, digital communities, business research, and early-stage digital projects. I bring a builder’s perspective and an analytical mindset, while continuing to develop my finance and research skills.',
  },
  {
    question: 'What do you hope to find in a community?',
    answer: 'I value communities where I can build practical business, finance, and communication skills, meet thoughtful entrepreneurs and collaborators, and contribute what I have learned from building digital projects. I want to learn, contribute, and turn good ideas into useful work.',
  },
];

export default function About() {
  return (
    <>
      <SectionHeading kicker="The Pilot" title="About Me" />
      <div className="gutter grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <motion.div
          className="mx-auto w-full max-w-md lg:max-w-none"
          initial={{ opacity: 0, scale: 0.88, filter: 'blur(12px)' }}
          whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1.2, ease: EASE }}
        >
        <Tilt max={5} className="rounded-2xl">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-white/10">
            <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_30%,#29251b,#111316_60%,#090a0c)]" />
            <div className="absolute inset-0 opacity-50 [background-image:repeating-linear-gradient(90deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_1px,transparent_1px,transparent_28px)]" />
            <img
              src={profile.portrait.src}
              srcSet={profile.portrait.srcSet || undefined}
              sizes="(max-width: 1024px) 90vw, 40vw"
              alt={profile.portrait.alt}
              loading="lazy"
              className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.3em] text-gold-bright">INTRODUCTION</p>
                <p className="font-display text-3xl leading-none text-bone">{profile.displayName}</p>
              </div>
              <span className="rounded border border-white/30 px-1.5 text-[10px] font-bold text-bone">{String(seasons.length).padStart(2, '0')} SEASONS</span>
            </div>
          </div>
        </Tilt>
        </motion.div>

        <div>
          <motion.p
            className="font-serif text-[clamp(1.6rem,3.2vw,2.6rem)] italic leading-[1.15] text-bone"
            initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE }}
          >
            {profile.about}
          </motion.p>
          <p className="mt-4 text-sm text-mist">— {profile.fullName}</p>

          <motion.div
            className="mt-8 flex flex-wrap gap-2"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.08 }}
          >
            {profile.tagline.map((role) => (
              <motion.div
                key={role}
                className="glass rounded-full px-4 py-2 text-xs font-semibold tracking-[0.16em] text-bone"
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
              >
                {role}
              </motion.div>
            ))}
          </motion.div>

          {profile.interests.length > 0 && <div className="mt-8">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-smoke">Interests</p>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((i) => (
                <span key={i} className="glass rounded-full px-3 py-1.5 text-xs font-medium text-bone">
                  {i}
                </span>
              ))}
            </div>
          </div>}
          <a href="/about/" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/40 px-4 py-2.5 text-xs font-semibold text-gold-bright transition hover:border-gold-bright hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-bright">
            Read my detailed About page <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <div className="gutter mt-20">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-gold-bright">Quick questions</p>
            <h3 className="mt-2 font-display text-2xl text-bone sm:text-3xl">A little more about me</h3>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-mist">A straightforward snapshot of what I’m learning, what I’ve built, and where I’m headed.</p>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {aboutFaq.map((item, index) => (
            <details key={item.question} open={index === 0} className="group rounded-2xl border border-white/10 bg-[#101113] p-5 transition-colors open:border-gold/40 sm:p-6">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                <span className="font-semibold leading-relaxed text-bone">{item.question}</span>
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-light text-gold-bright transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-7 text-mist">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
