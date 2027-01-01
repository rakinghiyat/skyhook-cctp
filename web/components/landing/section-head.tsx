import { DM_Sans } from 'next/font/google';

// Section heading after the flux template: a small eyebrow with a tick, a regular-weight DM Sans
// title, a muted line under it. Sizes are theirs except the eyebrow (13px, theirs 11px, enlarged on request) at 0.14em, title 36/48px at
// -0.025em, body 18px at 1.375. The tick is our blue instead of their red.
export const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' });

export default function SectionHead({
  eyebrow,
  title,
  desc,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  dark?: boolean;
}) {
  const muted = dark ? 'text-slate-400' : 'text-(--p2-muted)';
  return (
    <div className={`${dmSans.className} mx-auto max-w-3xl space-y-3 text-center lg:space-y-4`}>
      <div className="flex items-center justify-center gap-2">
        <span aria-hidden="true" className="inline-block h-3.5 w-px rounded-full bg-blue-600" />
        <span className={`text-[13px] font-semibold uppercase tracking-[0.14em] ${muted}`}>
          {eyebrow}
        </span>
      </div>
      <h2
        className={`text-4xl font-normal tracking-tight text-balance lg:text-5xl ${dark ? 'text-white' : 'text-(--p2-ink)'}`}
      >
        {title}
      </h2>
      {desc && <p className={`text-lg leading-snug ${muted}`}>{desc}</p>}
    </div>
  );
}
