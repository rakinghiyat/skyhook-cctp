// X and GitHub for the docs, bare glyphs left of the theme switch above "On this page", as in the
// landing header. The glyphs are cropped to their 16px drawing, and the padding (the tap area) is
// cancelled by an equal negative margin, so the wrapper's gap is the visible gap.
const btn = '-m-1.5 rounded-lg p-1.5 text-fd-foreground transition-colors hover:text-(--p2-accent)';

const SOCIALS = [
  ['GitHub', 'https://github.com/rakinghiyat/skyhook-cctp'],
  ['X', 'https://x.com/skyhookcctp'],
] as const;

export default function DocsSocials() {
  return (
    <>
      <a className={btn} href={SOCIALS[1][1]} aria-label="Skyhook on X" target="_blank" rel="noreferrer">
        <svg className="size-4 fill-current" viewBox="8 8 16 16" aria-hidden="true">
          <path d="m13.063 9 3.495 4.475L20.601 9h2.454l-5.359 5.931L24 23h-4.938l-3.866-4.893L10.771 23H8.316l5.735-6.342L8 9h5.063Zm-.74 1.347h-1.457l8.875 11.232h1.36l-8.778-11.232Z" />
        </svg>
      </a>
      <a className={btn} href={SOCIALS[0][1]} aria-label="Skyhook on GitHub" target="_blank" rel="noreferrer">
        <svg className="size-4 fill-current" viewBox="8 8 16 16" aria-hidden="true">
          <path d="M16 8.2c-4.4 0-8 3.6-8 8 0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4V22c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8.6-.2 1.3-.3 2-.3s1.4.1 2 .3c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.7 3.9.3.4.6.9.6 1.6v2.2c0 .2.1.5.6.4 3.2-1.1 5.5-4.1 5.5-7.6-.1-4.4-3.7-8-8.1-8z" />
        </svg>
      </a>
    </>
  );
}

// The sidebar's copy, for when the TOC column is gone: below xl. No frame. Bottom right of the
// sidebar from md (it sits on the left of the page), bottom left of the phone drawer (which opens
// from the right, so the right corner is the screen's edge). `docs-sidebar-socials` lets app/global.css
// drop the rule the drawer draws above its footer. The theme switch is not here: it floats top
// right from md to xl (app/docs/layout.tsx) and sits in the phone header below md.
export function DocsSidebarTools() {
  return (
    <div className="docs-sidebar-socials flex items-center justify-start gap-[25px] px-2 pt-2 pb-1 md:justify-end xl:hidden">
      <DocsSocials />
    </div>
  );
}
