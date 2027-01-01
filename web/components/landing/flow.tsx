'use client';

import { useEffect, useRef, useState, type ComponentType, type SVGProps } from 'react';
import { Hourglass, Vault, Wallet } from 'lucide-react';
import SectionHead, { dmSans } from './section-head';
import CursorGlow, { trackCursor } from './cursor-glow';

// How it works, as one branching diagram: CCTP delivers, Skyhook reads the hook, then either
// Deposit or Hold, then the recipient. The runs alternate, Deposit then Hold, so both handlers
// are shown. Every route is drawn faint and dotted; the active one is painted over it with a dot
// travelling in front, and each node lights up when the dot reaches it.
//
// Timing is linear on purpose: a node's light-up time is the dot's distance to it divided by the
// route length, which only holds if the dot moves at a constant speed.

const W = 104;
const H = 28;
const DELAY = 0.6; // seconds before the beam starts
const DUR = 2.6; // seconds for the beam to cross the whole route
const CYCLE = 6400; // ms per run

type Run = 'deposit' | 'hold';
export type Pt = [number, number];
type Box = { x: number; y: number };
type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }>;

type Layout = {
  viewBox: string;
  nodes: { cctp: Box; skyhook: Box; deposit: Box; hold: Box; recipient: Box };
  // Faint edges, always shown.
  edges: Pt[][];
  // The route each run paints.
  routes: Record<Run, Pt[]>;
};

// Wide: left to right, the branches above and below.
const WIDE: Layout = (() => {
  const g = 300; // between Skyhook and the branches
  const h = 461.5; // between the branches and the recipient
  return {
    viewBox: '0 0 600 200',
    nodes: {
      cctp: { x: 6, y: 86 },
      skyhook: { x: 167, y: 86 },
      deposit: { x: 329, y: 8 },
      hold: { x: 329, y: 164 },
      recipient: { x: 490, y: 86 },
    },
    edges: [
      [[110, 100], [167, 100]],
      [[271, 100], [g, 100], [g, 22], [329, 22]],
      [[271, 100], [g, 100], [g, 178], [329, 178]],
      [[433, 22], [h, 22], [h, 100], [490, 100]],
      [[433, 178], [h, 178], [h, 100], [490, 100]],
    ],
    routes: {
      deposit: [[110, 100], [g, 100], [g, 22], [h, 22], [h, 100], [594, 100]],
      hold: [[110, 100], [g, 100], [g, 178], [h, 178], [h, 100], [594, 100]],
    },
  };
})();

// Phone: top to bottom, the branches side by side.
const TALL: Layout = (() => {
  const g = 143;
  const h = 233;
  return {
    viewBox: '0 0 220 300',
    nodes: {
      cctp: { x: 58, y: 4 },
      skyhook: { x: 58, y: 84 },
      deposit: { x: 4, y: 174 },
      hold: { x: 112, y: 174 },
      recipient: { x: 58, y: 264 },
    },
    edges: [
      [[110, 32], [110, 84]],
      [[110, 112], [110, g], [56, g], [56, 174]],
      [[110, 112], [110, g], [164, g], [164, 174]],
      [[56, 202], [56, h], [110, h], [110, 264]],
      [[164, 202], [164, h], [110, h], [110, 264]],
    ],
    routes: {
      deposit: [[110, 32], [110, g], [56, g], [56, h], [110, h], [110, 292]],
      hold: [[110, 32], [110, g], [164, g], [164, h], [110, h], [110, 292]],
    },
  };
})();

/** An orthogonal path through the points, corners rounded. */
export function pathOf(pts: Pt[], r = 4) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const a = [Math.sign(cx - px), Math.sign(cy - py)];
    const b = [Math.sign(nx - cx), Math.sign(ny - cy)];
    d += ` L ${cx - a[0] * r} ${cy - a[1] * r} Q ${cx} ${cy} ${cx + b[0] * r} ${cy + b[1] * r}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L ${lx} ${ly}`;
}

/** How far along the route, as a fraction, the route first enters the box. */
function reach(pts: Pt[], box: Box) {
  const inside = (x: number, y: number) =>
    x >= box.x && x <= box.x + W && y >= box.y && y <= box.y + H;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let walked = 0;
  for (let i = 0; i < seg.length; i++) {
    for (let s = 0; s < seg[i]; s++) {
      const t = s / seg[i];
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t;
      const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
      if (inside(x, y)) return (walked + s) / total;
    }
    walked += seg[i];
  }
  return 1;
}

export type NodeProps = {
  box: Box;
  w?: number;
  label: string;
  sub: string;
  icon?: Icon;
  // mono: a black one-colour mark with a white twin (`-white.svg`) drawn in dark mode. Two files, not
  // a CSS `invert`: iOS Safari ignores CSS filters on an SVG <image>.
  img?: { src: string; w: number; h: number; mono?: boolean };
  lit?: boolean;
  dim?: boolean;
};

export function Node({ box, w = W, label, sub, icon: I, img, lit, dim }: NodeProps) {
  const ink = lit ? '#155DFC' : 'var(--p2-node-sub)';
  return (
    // A solid card-coloured backing under the dimmed content, so a dimmed node still hides the line and
    // the dot passing behind it.
    <g transform={`translate(${box.x} ${box.y})`}>
      <rect width={w} height={H} rx={4} style={{ fill: 'var(--p2-card)' }} />
      <g opacity={dim ? 0.55 : 1}>
        <rect
          width={w}
          height={H}
          rx={4}
          style={{ fill: 'var(--p2-card)', stroke: lit ? '#155DFC' : 'var(--p2-line)' }}
          strokeOpacity={lit ? 0.6 : 1}
          strokeWidth={lit ? 0.9 : 0.75}
        />
        {I && <I x={8} y={8} width={12} height={12} strokeWidth={1.5} style={{ color: lit ? '#155DFC' : 'var(--p2-node-icon)' }} />}
        {img && (
          <image className={img.mono ? 'dark:hidden' : undefined} href={img.src} x={14 - img.w / 2} y={14 - img.h / 2} width={img.w} height={img.h} />
        )}
        {img?.mono && (
          <image className="hidden dark:inline" href={img.src.replace('.svg', '-white.svg')} x={14 - img.w / 2} y={14 - img.h / 2} width={img.w} height={img.h} />
        )}
        <text x={27} y={12.6} fontSize={8.2} fontWeight={600} style={{ fill: 'var(--p2-ink)' }} letterSpacing={0.05}>
          {label}
        </text>
        <text x={27} y={21.4} fontSize={5} fontWeight={600} letterSpacing={0.55} style={{ fill: ink }}>
          {sub}
        </text>
      </g>
    </g>
  );
}

const CAPTIONS: Record<Run, { eyebrow: string; title: string; body: string }> = {
  deposit: {
    eyebrow: 'Deposit',
    title: 'The USDC arrives already invested',
    body: 'The instruction names a SEP-56 vault. Skyhook deposits into it in the same transaction that minted the USDC, and the shares belong to the recipient.',
  },
  hold: {
    eyebrow: 'Hold',
    title: 'The USDC waits until it can be received',
    body: 'If the recipient cannot receive yet, or the named handler fails, the USDC is held on-chain. The recipient claims it later, and a sponsor pays the fee.',
  },
};

function Diagram({ layout, run, n }: { layout: Layout; run: Run; n: number }) {
  const { nodes } = layout;
  const route = layout.routes[run];
  const d = pathOf(route);
  const branch = run === 'deposit' ? nodes.deposit : nodes.hold;
  const tBranch = DELAY + DUR * reach(route, branch);
  const tEnd = DELAY + DUR * reach(route, nodes.recipient);
  const id = layout === WIDE ? 'p2f-w' : 'p2f-t';
  const [x1, y1] = route[0];
  const [x2, y2] = route[route.length - 1];

  const base = {
    cctp: { label: 'USDC via CCTP', sub: 'BURN · ATTEST · MINT', img: { src: '/chains/circle.svg', w: 12, h: 12, mono: true } },
    skyhook: { label: 'Skyhook', sub: 'READS THE HOOK', img: { src: '/mark-v2.svg', w: 7.4, h: 12 } },
    deposit: { label: 'Deposit to vault', sub: 'DEPOSIT HANDLER', icon: Vault },
    hold: { label: 'Hold for claim', sub: 'HOLD HANDLER', icon: Hourglass },
    recipient: {
      label: 'Recipient',
      sub: run === 'deposit' ? 'OWNS VAULT SHARES' : 'CLAIMABLE USDC',
      icon: Wallet,
    },
  };
  const other = run === 'deposit' ? 'hold' : 'deposit';

  return (
    <svg viewBox={layout.viewBox} className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-beam`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
          <stop offset="0" stopColor="#155DFC" />
          <stop offset="1" stopColor="#5FE6F4" />
        </linearGradient>
      </defs>

      <g stroke="#9CA3AF" strokeOpacity={0.6} strokeWidth={0.8} strokeDasharray="1 3" strokeLinecap="round" fill="none">
        {layout.edges.map((e, i) => (
          <path key={i} d={pathOf(e)} />
        ))}
      </g>

      {/* Remounted every run (key), so the CSS animations start again. */}
      <g key={n}>
        <path
          d={d}
          pathLength={1}
          className="p2f-beam"
          stroke={`url(#${id}-beam)`}
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle r={2.5} cx={0} cy={0} fill="#155DFC" className="p2f-dot" style={{ offsetPath: `path('${d}')` }} />

        <Node box={nodes.cctp} {...base.cctp} lit />
        <Node box={nodes.skyhook} {...base.skyhook} lit />
        <Node box={nodes[other]} {...base[other]} dim />
        <Node box={branch} {...base[run]} />
        <Node box={nodes.recipient} {...base.recipient} />

        {/* The lit copies fade in over the plain ones when the dot arrives. */}
        <g className="p2f-lit" style={{ animationDelay: `${tBranch}s` }}>
          <Node box={branch} {...base[run]} lit />
        </g>
        <g className="p2f-lit" style={{ animationDelay: `${tEnd}s` }}>
          <Node box={nodes.recipient} {...base.recipient} lit />
        </g>
        <rect
          x={nodes.recipient.x - 3}
          y={nodes.recipient.y - 3}
          width={W + 6}
          height={H + 6}
          rx={6}
          fill="none"
          stroke="#155DFC"
          strokeWidth={0.8}
          className="p2f-pulse"
          style={{
            animationDelay: `${tEnd}s`,
            transformOrigin: `${nodes.recipient.x + W / 2}px ${nodes.recipient.y + H / 2}px`,
          }}
        />
      </g>
    </svg>
  );
}

export default function Flow() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState<Run>('deposit');
  const [n, setN] = useState(0);
  const [started, setStarted] = useState(false);

  // Start when the diagram scrolls into view, then alternate. Reduced motion: one still frame.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStarted(true);
      return;
    }
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setStarted(true);
        timer = setInterval(() => {
          setRun((r) => (r === 'deposit' ? 'hold' : 'deposit'));
          setN((k) => k + 1);
        }, CYCLE);
      },
      { threshold: 0.4 },
    );
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      if (timer) clearInterval(timer);
    };
  }, []);

  const c = CAPTIONS[run];

  return (
    <section>
      <style>{`
        @keyframes p2f-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @keyframes p2f-move {
          0% { offset-distance: 0%; opacity: 0; }
          5% { opacity: 1; }
          92% { opacity: 1; }
          100% { offset-distance: 100%; opacity: 0; }
        }
        @keyframes p2f-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes p2f-ring {
          0% { opacity: 0; transform: scale(0.98); }
          40% { opacity: 0.5; }
          100% { opacity: 0; transform: scale(1.08); }
        }
        @keyframes p2f-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .p2f-beam { stroke-dasharray: 1; stroke-dashoffset: 1; }
        .p2f-dot { opacity: 0; }
        .p2f-lit, .p2f-pulse { opacity: 0; }
        .p2f-on .p2f-beam { animation: p2f-draw ${DUR}s linear ${DELAY}s both; }
        .p2f-on .p2f-dot { animation: p2f-move ${DUR}s linear ${DELAY}s both; }
        .p2f-on .p2f-lit { animation: p2f-fade 0.4s ease-out both; }
        .p2f-on .p2f-pulse { animation: p2f-ring 0.9s ease-out both; transform-box: view-box; }
        .p2f-caption { animation: p2f-rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .p2f-beam { stroke-dashoffset: 0; animation: none !important; }
          .p2f-lit { opacity: 1; animation: none !important; }
          .p2f-dot, .p2f-pulse { animation: none !important; opacity: 0; }
          .p2f-caption { animation: none; }
        }
      `}</style>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="pb-24 pt-2.5 md:pb-40">
          <div className="pb-12 md:pb-16">
            <SectionHead
              eyebrow="How it works"
              title="Everything here existed except one link"
              desc="Circle already carries USDC to Stellar. What it does not do is run the instruction a sender attaches, so the money arrives and then nothing happens. Skyhook is that missing step."
            />
          </div>

          <div
            ref={ref}
            onMouseMove={(e) => trackCursor(ref.current, e)}
            className={`group relative mx-auto overflow-hidden rounded-xl border border-(--p2-line) bg-(--p2-card) ${started ? 'p2f-on' : ''}`}
          >
            {/* Faint grid behind the routes, fading out toward the card's edges. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 text-(--p2-ink) opacity-[0.05] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, currentColor 1px, transparent 1px), linear-gradient(to right, currentColor 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            />
            <div className="relative px-4 pt-8 sm:px-8 md:pt-12">
              <div className="hidden md:block">
                <Diagram layout={WIDE} run={run} n={n} />
              </div>
              <div className="mx-auto max-w-sm md:hidden">
                <Diagram layout={TALL} run={run} n={n} />
              </div>
            </div>
            <div key={n} className="p2f-caption relative px-6 pb-8 pt-6 sm:px-10 md:pb-10">
              <div className={`${dmSans.className} mb-2 flex items-center gap-2`}>
                <span aria-hidden="true" className="inline-block h-3.5 w-px rounded-full bg-blue-600" />
                <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-(--p2-muted)">
                  {c.eyebrow}
                </span>
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-(--p2-ink)">{c.title}</h3>
              <p className="mt-1.5 max-w-2xl text-[15px] text-(--p2-soft)">{c.body}</p>
            </div>
            <CursorGlow />
          </div>
        </div>
      </div>
    </section>
  );
}
