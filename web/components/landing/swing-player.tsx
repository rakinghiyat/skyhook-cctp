'use client';

import { useEffect, useRef } from 'react';

// The swing asset as a frame sequence rendered in Blender (docs/UI-DIRECTION.md): the camera
// circles from 275 to 355 degrees while the hook swings from left to right. On load it plays
// through once; after that, scrolling through the hero runs it backwards, so the bottom of the
// hero is frame 0 again. The frames carry a slow-in, slow-out ease (smootherstep), which suits
// scrolling but makes the intro feel late to start, so the intro re-times them: it undoes the
// baked ease and plays an ease-out instead, moving at once and settling gently.
//
// Two things keep it smooth. Frames are decoded up front (createImageBitmap), so drawing never
// waits on a decode. And the position is fractional: frame 12.4 is frame 12 and frame 13 mixed
// 60/40 with additive compositing, which on premultiplied pixels is an exact crossfade. Without
// it, the frames step visibly whenever the position moves slower than one frame per paint.
const FRAMES = 160;
const LAST = FRAMES - 1;
const INTRO_MS = 2400;
// The headline starts moving 0.35s after the hero is released (hero.tsx); the object waits the same.
const INTRO_DELAY_MS = 350;
const smootherstep = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
// The frame (0-1) whose baked motion equals m: smootherstep is monotonic, so bisect.
const frameFor = (m: number) => {
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2;
    if (smootherstep(mid) < m) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const src = (i: number) => `/images/3d/hero-swing/${String(i + 1).padStart(4, '0')}.webp`;

export default function SwingPlayer({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    // Let the hero's text entrance run. Called when the intro starts, or after 1.5s at the latest
    // so a slow connection never leaves the text waiting on the frames.
    const release = () => c.closest('section')?.removeAttribute('data-hold');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return release();
    const giveUp = window.setTimeout(release, 1500);
    let raf = 0;
    let cancelled = false;
    let bitmaps: ImageBitmap[] = [];
    let shown = -1;
    let current = 0;
    let introStart = 0;

    const draw = (f: number) => {
      if (Math.abs(f - shown) < 0.002) return;
      const i = Math.min(Math.floor(f), FRAMES - 1);
      const t = f - i;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - t;
      ctx.drawImage(bitmaps[i], 0, 0);
      if (t > 0.001 && i + 1 < FRAMES) {
        ctx.globalAlpha = t;
        ctx.drawImage(bitmaps[i + 1], 0, 0);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (shown < 0 && poster.current) poster.current.style.visibility = 'hidden';
      shown = f;
    };

    // Scroll progress through the hero: 0 at the top, 1 once the hero has scrolled away.
    const scrollTarget = () => {
      const hero = c.closest('section');
      const h = hero ? hero.offsetHeight : window.innerHeight;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      return LAST * (1 - p);
    };

    const tick = (t: number) => {
      if (!introStart) introStart = t + INTRO_DELAY_MS;
      const intro = Math.min(Math.max((t - introStart) / INTRO_MS, 0), 1);
      if (intro < 1) current = frameFor(1 - (1 - intro) ** 3) * LAST;
      else current += (scrollTarget() - current) * 0.06;
      draw(current);
      raf = requestAnimationFrame(tick);
    };

    Promise.all(
      Array.from({ length: FRAMES }, (_, i) =>
        fetch(src(i))
          .then((r) => r.blob())
          .then((b) => createImageBitmap(b)),
      ),
    ).then((bs) => {
      if (cancelled) return bs.forEach((b) => b.close());
      bitmaps = bs;
      c.width = bs[0].width;
      c.height = bs[0].height;
      window.clearTimeout(giveUp);
      release();
      raf = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(giveUp);
      cancelAnimationFrame(raf);
      bitmaps.forEach((b) => b.close());
    };
  }, []);

  // The first frame shows until the sequence has loaded, so the hero is never empty; it is
  // hidden on the first canvas draw, or the two would show through each other.
  return (
    <div className={`relative ${className}`}>
      <img ref={poster} src={src(0)} alt="" aria-hidden="true" className="w-full select-none" />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
    </div>
  );
}
