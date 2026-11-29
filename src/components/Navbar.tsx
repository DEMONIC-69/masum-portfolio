import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import calculator from '../data/investmentCalculator.json';
import { sectionMeta, viewerProfiles, type ProfileId, type SectionId } from '../data/portfolio';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { useDesktop } from '../hooks/useMedia';
import { SeriesMark } from './Poster';
import { ProfileAvatar } from './ProfileSelector';
import { EASE } from './fx';

type SectionLink = { id: 'top' | SectionId; label: string };

export default function Navbar({ order, profileId, onSwitch, onReplay }: { order: SectionId[]; profileId: ProfileId; onSwitch: (id: ProfileId) => void; onReplay: () => void }) {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [active, setActive] = useState<string>('top');
  const { scrollTo } = useSmoothScroll();
  const menuRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const desktop = useDesktop();

  useEffect(() => {
    if (desktop) setMobileNav(false);
  }, [desktop]);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 400 && y > prev && !menu && !mobileNav);
  });

  useEffect(() => {
    const ids = ['top', ...order];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [order]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [menu]);

  const go = (id: string) => {
    setMobileNav(false);
    scrollTo(`#${id}`, { offset: id === 'top' ? 0 : -(barRef.current?.offsetHeight ?? 64) });
  };

  const current = viewerProfiles.find((p) => p.id === profileId)!;
  const links: SectionLink[] = [{ id: 'top', label: 'Home' }, ...order.map((id) => ({ id, label: sectionMeta[id].nav }))];
  // Group Research and Market Views together so the Recruiter menu also fits on narrow phones.
  const lastRowStart = profileId === 'recruiter' ? 10 : 9;
  const rows = [links.slice(0, 5), links.slice(5, lastRowStart), links.slice(lastRowStart)].filter((row) => row.length > 0);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-[60]"
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <div
        ref={barRef}
        className={`gutter grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b transition-[background,backdrop-filter] duration-500 md:h-[72px] lg:h-auto lg:min-h-[108px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-6 lg:py-2.5 ${
          solid || mobileNav ? 'border-white/10 bg-ink/90 backdrop-blur-xl' : 'border-transparent bg-gradient-to-b from-black/90 to-transparent lg:to-ink/60'
        }`}
      >
        <button type="button" onClick={() => go('top')} className="justify-self-start text-[22px]" aria-label="Back to top">
          <SeriesMark />
        </button>
        <nav className="hidden min-w-0 flex-col gap-0.5 lg:flex" aria-label="Sections">
          <SectionRows rows={rows} active={active} onSelect={go} />
        </nav>

        <div className="flex items-center gap-3 justify-self-end">
          <button
            type="button"
            onClick={() => go('contact')}
            className="hidden whitespace-nowrap rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-bone transition hover:border-gold-bright hover:text-gold-bright sm:block"
          >
            LET&apos;S BUILD
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setMobileNav(false);
                setMenu((m) => !m);
              }}
              aria-haspopup="menu"
              aria-expanded={menu}
              aria-label={`Viewing as ${current.name}. Switch profile`}
              className="flex items-center gap-2 rounded-md p-1"
            >
              <ProfileAvatar id={profileId} size="sm" />
              <motion.span animate={{ rotate: menu ? 180 : 0 }} className="text-[10px] text-mist">
                ▼
              </motion.span>
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="absolute right-0 top-12 w-60 origin-top-right rounded-xl border border-white/10 bg-ink-2/95 p-2 shadow-2xl backdrop-blur-xl"
                >
                  <p className="px-3 pb-2 pt-1 text-[10px] font-semibold tracking-[0.24em] text-smoke">WHO&apos;S WATCHING?</p>
                  {viewerProfiles.map((p) => (
                    <button
                      key={p.id}
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        onSwitch(p.id);
                        setMenu(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-white/5 ${p.id === profileId ? 'bg-white/[0.06]' : ''}`}
                    >
                      <ProfileAvatar id={p.id} size="sm" />
                      <span>
                        <span className="block text-sm text-bone">{p.name}</span>
                        <span className="block text-[11px] text-smoke">{p.blurb}</span>
                      </span>
                    </button>
                  ))}
                  <div className="my-2 border-t border-white/10" />
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      onReplay();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-gold-bright transition hover:bg-white/5 hover:text-bone"
                  >
                    <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-md border border-gold/30 bg-gold/10">▶</span>
                    <span>Play intro <span className="block text-[11px] font-normal text-smoke">Then choose a profile</span></span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            type="button"
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
            aria-label={mobileNav ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNav}
            aria-controls="mobile-section-navigation"
            onClick={() => {
              setMenu(false);
              setMobileNav((v) => !v);
            }}
          >
            <motion.span className="block h-0.5 w-5 bg-bone" animate={{ rotate: mobileNav ? 45 : 0, y: mobileNav ? 4 : 0 }} />
            <motion.span className="block h-0.5 w-5 bg-bone" animate={{ rotate: mobileNav ? -45 : 0, y: mobileNav ? -4 : 0 }} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileNav && (
          <motion.nav
            id="mobile-section-navigation"
            aria-label="Sections"
            className="gutter max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-white/10 bg-ink/95 pb-4 pt-2 backdrop-blur-xl md:max-h-[calc(100dvh-4.5rem)] lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <SectionRows rows={rows} active={active} onSelect={go} mobile />
            <button
              type="button"
              className="mx-auto mt-3 block min-h-10 rounded-full border border-white/15 px-4 text-xs font-semibold text-gold-bright hover:border-gold-bright sm:hidden"
              onClick={() => go('contact')}
            >
              Let&apos;s Build
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

function SectionRows({ rows, active, onSelect, mobile = false }: {
  rows: SectionLink[][];
  active: string;
  onSelect: (id: SectionLink['id']) => void;
  mobile?: boolean;
}) {
  const rowClass = mobile
    ? 'flex flex-wrap items-center justify-center gap-x-1 border-b border-white/10 py-0.5 max-[359px]:gap-x-0.5 sm:gap-x-3'
    : 'flex items-center justify-center gap-x-4 xl:gap-x-6';
  const itemClass = `relative flex items-center whitespace-nowrap px-1 font-medium text-mist transition-colors hover:text-bone aria-[current=location]:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright ${
    mobile ? 'min-h-10 text-xs max-[359px]:px-0.5 max-[359px]:text-[11px]' : 'min-h-7 text-[13px]'
  }`;

  return rows.map((row, index) => (
    <ul key={row[0].id} className={rowClass}>
      {row.map(({ id, label }) => (
        <li key={id}>
          <button
            type="button"
            aria-current={active === id ? 'location' : undefined}
            onClick={() => onSelect(id)}
            className={itemClass}
          >
            {label}
            {active === id && (
              <motion.span
                layoutId={mobile ? 'mobile-nav-underline' : 'nav-underline'}
                className="absolute inset-x-1 bottom-0.5 h-0.5 rounded bg-gold"
              />
            )}
          </button>
        </li>
      ))}
      {index === rows.length - 1 && (
        <li>
          <a href={calculator.path} className={itemClass}>SIP Calculator</a>
        </li>
      )}
    </ul>
  ));
}
