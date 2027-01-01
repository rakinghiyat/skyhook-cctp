'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X as Close } from 'lucide-react';
import ThemeToggle from '@/components/ui/theme-toggle';

// Two lines, after the reference. The first is the site bar; the second names the product and
// lists the page's sections, and the section being read is highlighted as the reader scrolls.
// Transparent over the hero, solid once the page moves.
const REPO = 'https://github.com/rakinghiyat/skyhook-cctp';
const X = 'https://x.com/skyhookcctp';
export const SECTIONS = [
  ['how-it-works', 'How it works'],
  ['integrate', 'Integrate'],
  ['guarantees', 'Guarantees'],
  ['deployed', 'Deployed'],
] as const;

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  // Below `md` (768px, where circle.com folds its page nav) the section links live in a menu. It closes on a tap outside and on Escape too,
  // not only on its own button, which is a trap on a touch screen (web/CLAUDE.md, phone width).
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      // The section whose top has passed a line a third of the way down the screen.
      const line = window.innerHeight / 3;
      let current: string | null = null;
      for (const [id] of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // On a page without the sections (the claim page) the link simply goes to them on the home page.
  const go = (e: React.MouseEvent, id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${scrolled ? 'bg-(--p2-surface)' : 'bg-transparent'}`}
    >
      <div className="mx-auto flex h-16 max-w-[1150px] items-center px-5">
        <a href="/" aria-label="Skyhook home" className="shrink-0">
          <img src="/lockup-v2.png" alt="Skyhook" className="h-9 w-auto dark:hidden" />
          <img src="/lockup-v2-white.png" alt="Skyhook" className="hidden h-9 w-auto dark:block" />
        </a>

        {/* X and GitHub, the theme switch, then Docs, with the same visible gap between each. The
            glyphs are cropped to their 16px drawing, and the links' padding (the tap area) is
            cancelled by an equal negative margin so it does not widen the gap. Under 440px X and
            GitHub move into the menu (below), as the same glyphs. */}
        <div className="ml-auto flex items-center gap-[18px]">
          <a className="-m-1.5 hidden rounded-lg p-1.5 text-(--p2-ink) hover:text-(--p2-accent) min-[440px]:block" href={X} aria-label="Skyhook on X" target="_blank" rel="noreferrer">
            <svg className="size-4 fill-current" viewBox="8 8 16 16" aria-hidden="true">
              <path d="m13.063 9 3.495 4.475L20.601 9h2.454l-5.359 5.931L24 23h-4.938l-3.866-4.893L10.771 23H8.316l5.735-6.342L8 9h5.063Zm-.74 1.347h-1.457l8.875 11.232h1.36l-8.778-11.232Z" />
            </svg>
          </a>
          <a className="-m-1.5 hidden rounded-lg p-1.5 text-(--p2-ink) hover:text-(--p2-accent) min-[440px]:block" href={REPO} aria-label="Skyhook on GitHub" target="_blank" rel="noreferrer">
            <svg className="size-4 fill-current" viewBox="8 8 16 16" aria-hidden="true">
              <path d="M16 8.2c-4.4 0-8 3.6-8 8 0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4V22c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8.6-.2 1.3-.3 2-.3s1.4.1 2 .3c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.7 3.9.3.4.6.9.6 1.6v2.2c0 .2.1.5.6.4 3.2-1.1 5.5-4.1 5.5-7.6-.1-4.4-3.7-8-8.1-8z" />
            </svg>
          </a>
          {/* The same square switch as the docs; the theme is shared with them. */}
          <ThemeToggle />
          {/* Same look as the hero's "Read the docs", one size down. */}
          <a
            href="/docs"
            className="inline-flex h-9 items-center rounded-lg border-[1.5px] border-(--p2-btn) bg-(--p2-btn) px-4 text-sm font-bold tracking-[-0.5px] text-(--p2-on-btn) transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] hover:border-(--p2-btn-hover) hover:bg-(--p2-btn-hover)"
          >
            Docs
          </a>
        </div>
      </div>

      {/* -mt-1.5 lifts line 2 a little toward line 1; pb-3 keeps its text off the bottom edge. */}
      <div className="mx-auto -mt-1.5 flex h-14 max-w-[1150px] items-center px-5 pb-3">
        <p className="text-lg font-medium tracking-[0.005em] text-(--p2-ink)">CCTP Hooks for Stellar</p>
        <nav className="ml-auto hidden items-center gap-9 md:flex">
          {SECTIONS.map(([id, label]) => (
            <a
              key={id}
              href={`/#${id}`}
              onClick={(e) => go(e, id)}
              className={`relative py-2 text-lg tracking-[0.005em] transition-colors duration-700 ease-out ${active === id ? 'text-(--p2-accent)' : 'text-(--p2-ink) hover:text-(--p2-accent)'}`}
            >
              {label}
              <span
                className={`absolute bottom-0 left-0 h-[1.5px] w-full bg-blue-600 transition-[max-width] duration-500 ease-in-out ${active === id ? 'max-w-full' : 'max-w-0'}`}
              />
            </a>
          ))}
        </nav>

        <div ref={menu} className="ml-auto md:hidden">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="p2-menu"
            aria-label={open ? 'Close the section menu' : 'Open the section menu'}
            className="-mr-1.5 rounded-lg p-1.5 text-(--p2-ink)"
          >
            {open ? <Close className="size-6" strokeWidth={1.75} /> : <Menu className="size-6" strokeWidth={1.75} />}
          </button>
          <nav
            id="p2-menu"
            className={`absolute inset-x-5 top-full rounded-xl border border-(--p2-line) bg-(--p2-card) p-2 shadow-[0_16px_36px_-20px_rgba(20,26,58,0.25)] transition-[opacity,translate] duration-200 ${
              open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'
            }`}
          >
            {SECTIONS.map(([id, label]) => (
              <a
                key={id}
                href={`/#${id}`}
                onClick={(e) => go(e, id)}
                tabIndex={open ? 0 : -1}
                className={`block rounded-lg px-3 py-2.5 text-base ${active === id ? 'bg-blue-600/[0.06] text-(--p2-accent)' : 'text-(--p2-ink)'}`}
              >
                {label}
              </a>
            ))}
            {/* The X and GitHub glyphs, side by side 20px apart, as in the docs' phone sidebar. */}
            <div className="mt-2 flex items-center gap-5 border-t border-(--p2-line-soft) px-3 pt-4 pb-2 min-[440px]:hidden">
              <a href={X} aria-label="Skyhook on X" target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} className="-m-1.5 rounded-lg p-1.5 text-(--p2-ink) hover:text-(--p2-accent)">
                <svg className="size-4 fill-current" viewBox="8 8 16 16" aria-hidden="true">
                  <path d="m13.063 9 3.495 4.475L20.601 9h2.454l-5.359 5.931L24 23h-4.938l-3.866-4.893L10.771 23H8.316l5.735-6.342L8 9h5.063Zm-.74 1.347h-1.457l8.875 11.232h1.36l-8.778-11.232Z" />
                </svg>
              </a>
              <a href={REPO} aria-label="Skyhook on GitHub" target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} className="-m-1.5 rounded-lg p-1.5 text-(--p2-ink) hover:text-(--p2-accent)">
                <svg className="size-4 fill-current" viewBox="8 8 16 16" aria-hidden="true">
                  <path d="M16 8.2c-4.4 0-8 3.6-8 8 0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4V22c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8.6-.2 1.3-.3 2-.3s1.4.1 2 .3c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.7 3.9.3.4.6.9.6 1.6v2.2c0 .2.1.5.6.4 3.2-1.1 5.5-4.1 5.5-7.6-.1-4.4-3.7-8-8.1-8z" />
                </svg>
              </a>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
