import note from '../data/koreaNote.json';

export default function KoreaNoteLink() {
  return <a href={note.path} className="group flex flex-wrap items-center gap-4 rounded-xl border border-gold-bright/25 bg-ink-2 p-4 hover:border-gold-bright/70 sm:flex-nowrap">
    <img src={note.poster} alt="" width="240" height="135" loading="lazy" className="aspect-video w-40 rounded-md object-cover" />
    <div>
      <p className="text-xs font-semibold text-gold-bright">South Korea · Research film · 9:46</p>
      <p className="mt-1 font-display text-2xl tracking-wide text-bone sm:text-3xl">{note.title}</p>
      <p className="mt-2 text-sm text-mist group-hover:text-bone">Watch the episode and read the research ↗</p>
    </div>
  </a>;
}
