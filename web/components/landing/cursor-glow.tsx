import type { MouseEvent } from 'react';

// The cursor light and lit border shared by the How it works card and the Guarantees pictures,
// after react.email's component cards. Put <CursorGlow /> inside a `group` with `relative` and
// `overflow-hidden`, and call `trackCursor` from that element's onMouseMove. The position goes into
// CSS variables, so moving the mouse re-renders nothing. Desktop only, as theirs.

/** Writes the cursor position, relative to `el`, into --mx and --my on `el`. */
export function trackCursor(el: HTMLElement | null, e: MouseEvent) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}

export default function CursorGlow() {
  return (
    <>
      {/* A real class for the ring: the `mask` shorthand resets mask-composite, so the order of
          these declarations matters (web/CLAUDE.md, "A trap worth naming"). */}
      <style>{`
        .p2-glow-ring {
          position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
          background: radial-gradient(11rem circle at var(--mx, 50%) var(--my, 50%), rgba(21,93,252,0.6), rgba(95,230,244,0.4) 45%, transparent 80%);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
        }
        /* The soft light inside the card. Dark mode takes about half: the same alpha on a dark
           card reads far brighter than on a white one. */
        .p2-glow-fill {
          background: radial-gradient(24rem circle at var(--mx, 50%) var(--my, 50%), rgba(95,230,244,0.08), rgba(21,93,252,0.03) 50%, transparent 80%);
        }
        .dark .p2-glow-fill {
          background: radial-gradient(24rem circle at var(--mx, 50%) var(--my, 50%), rgba(95,230,244,0.035), rgba(21,93,252,0.015) 50%, transparent 80%);
        }
      `}</style>
      <div
        aria-hidden="true"
        className="p2-glow-fill pointer-events-none absolute -inset-px hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block"
      />
      <div
        aria-hidden="true"
        className="p2-glow-ring hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block"
      />
    </>
  );
}
