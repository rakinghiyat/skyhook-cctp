'use client';

import { useEffect, useRef } from 'react';

// Clay pieces in the margins beside a section, after circle.com/cross-chain-transfer-protocol: they
// sit just outside the content column, later pieces over earlier ones, some blurred and smaller to read as farther away, and
// they drift at different speeds as the page scrolls. Only on screens wide enough to have margins.
export type Piece = {
  src: string;
  side: 'left' | 'right';
  top: string; // from the top of the section
  width: number; // CSS px
  gap?: number; // px between the content column and the piece; negative reaches under it
  far?: boolean; // blurred and dimmed
  blur?: number; // px, for a far piece that should stay softer than the default 5
  speed?: number; // px of drift per px scrolled past the section centre
  rotate?: number; // degrees, so one render can sit at another angle
};

// Half of max-w-6xl (the content column), so pieces are placed from its edge.
const HALF = 576;
// Clipped sideways only, so a piece may reach above its section into the one before.

export default function Decor({ pieces }: { pieces: Piece[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = [...el.children] as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const off = r.top + r.height / 2 - innerHeight / 2;
      items.forEach((it, i) => {
        it.style.transform = `translate3d(0, ${(off * (pieces[i].speed ?? 0.1)).toFixed(1)}px, 0) rotate(${pieces[i].rotate ?? 0}deg)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pieces]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 hidden overflow-x-clip min-[1320px]:block"
    >
      {pieces.map((p, i) => (
        <img
          key={i}
          src={p.src}
          alt=""
          loading="lazy"
          draggable={false}
          className={`absolute h-auto select-none will-change-transform ${p.far ? 'opacity-70' : ''}`}
          style={{
            top: p.top,
            filter: p.far ? `blur(${p.blur ?? 5}px)` : undefined,
            transform: p.rotate ? `rotate(${p.rotate}deg)` : undefined,
            width: p.width,
            [p.side === 'left' ? 'right' : 'left']: `calc(50% + ${HALF + (p.gap ?? 24)}px)`,
          }}
        />
      ))}
    </div>
  );
}
