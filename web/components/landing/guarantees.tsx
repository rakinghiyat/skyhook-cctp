'use client';

// Client, because the nodes come from flow.tsx (a client module) and take icon components as props.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Ban,
  CircleX,
  Database,
  FileCode,
  Hourglass,
  Lock,
  Plus,
  Radio,
  Send,
  Signature,
  Vault,
  Wallet,
} from 'lucide-react';
import { FEATURES } from '@/components/guarantees';
import { Node, pathOf, type NodeProps, type Pt } from './flow';
import SectionHead, { dmSans } from './section-head';
import CursorGlow, { trackCursor } from './cursor-glow';

// The six guarantees, after the flux template's feature showcase: alternating rows, picture on
// one side and words on the other. They show screenshots; Skyhook has no product screens, so each
// picture is a small diagram of the mechanism the guarantee describes, drawn with the same nodes
// as the How it works flow. The words are the live page's (`FEATURES`), so the two cannot drift.

const CCTP = { src: '/chains/circle.svg', w: 12, h: 12, mono: true };
const MARK = { src: '/mark-v2.svg', w: 7.4, h: 12 };

function Line({ pts, lit }: { pts: Pt[]; lit?: boolean }) {
  return lit ? (
    <path d={pathOf(pts)} stroke="#155DFC" strokeOpacity={0.7} strokeWidth={1.1} fill="none" />
  ) : (
    <path
      d={pathOf(pts)}
      stroke="#9CA3AF"
      strokeOpacity={0.6}
      strokeWidth={0.8}
      strokeDasharray="1 3"
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Tag({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize={5} fontWeight={600} letterSpacing={0.6} fill="#155DFC">
      {children}
    </text>
  );
}

const TRAVEL = 0.7; // the dot reaches the end of its route at 70% of its loop

const lengthOf = (pts: Pt[]) =>
  pts.slice(1).reduce((sum, p, k) => sum + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);

/**
 * Seconds per loop for picture i. Every dot moves at the same speed, Hold's (picture 2, 3.4s),
 * so a longer route takes longer instead of making its dot faster.
 */
const loopOf = (i: number) => (3.4 * lengthOf(ROUTES[i])) / lengthOf(ROUTES[1]);

/** Fraction of the route walked when it first enters the box. */
function entry(pts: Pt[], box: { x: number; y: number }, w: number) {
  const seg = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let walked = 0;
  for (let k = 0; k < seg.length; k++) {
    for (let d = 0; d < seg[k]; d++) {
      const x = pts[k][0] + ((pts[k + 1][0] - pts[k][0]) * d) / seg[k];
      const y = pts[k][1] + ((pts[k + 1][1] - pts[k][1]) * d) / seg[k];
      if (x >= box.x && x <= box.x + w && y >= box.y && y <= box.y + 28) return (walked + d) / total;
    }
    walked += seg[k];
  }
  return 1;
}

/**
 * The last node of a picture: plain until the dot reaches it, then it lights up and pulses, as
 * the Recipient does in the How it works flow. The lit copy and the pulse run on the dot's loop,
 * delayed to the moment the dot enters this box, so they stay in step on every pass.
 */
function Arrive({ i, ...node }: NodeProps & { i: number }) {
  const w = node.w ?? 104;
  const at = `${(loopOf(i) * TRAVEL * entry(ROUTES[i], node.box, w)).toFixed(2)}s`;
  return (
    <>
      <Node {...node} />
      <g className="p2g-lit" style={{ animationDelay: `calc(var(--p2g-start, 0s) + ${at})` }}>
        <Node {...node} lit />
      </g>
      <rect
        x={node.box.x - 3}
        y={node.box.y - 3}
        width={w + 6}
        height={34}
        rx={6}
        fill="none"
        stroke="#155DFC"
        strokeWidth={0.8}
        className="p2g-pulse"
        style={{ animationDelay: `calc(var(--p2g-start, 0s) + ${at})`, transformOrigin: `${node.box.x + w / 2}px ${node.box.y + 14}px` }}
      />
    </>
  );
}

// 320x256 each, so nodes render at about the size they do in the flow card.
const PICTURES: ReactNode[] = [
  // Executed on arrival: mint and deposit inside one transaction.
  <>
    <rect x={44} y={22} width={232} height={212} rx={8} fill="none" stroke="#155DFC" strokeOpacity={0.35} strokeDasharray="3 3" />
    <Tag x={56} y={36}>ONE TRANSACTION</Tag>
    <Line pts={[[160, 76], [160, 114]]} lit />
    <Line pts={[[160, 142], [160, 180]]} lit />
    <Node box={{ x: 108, y: 48 }} label="Mint USDC" sub="CCTP FORWARDER" img={CCTP} lit />
    <Node box={{ x: 108, y: 114 }} label="Deposit" sub="SEP-56 VAULT" icon={Vault} lit />
    <Arrive i={0} box={{ x: 108, y: 180 }} label="Vault shares" sub="TO THE RECIPIENT" icon={Wallet} />
  </>,

  // Held, not bounced: the recipient is not ready, so the USDC goes to Hold and waits.
  <>
    <Line pts={[[124, 82], [196, 82]]} />
    <path d="M156 78 l8 8 M164 78 l-8 8" stroke="#9CA3AF" strokeWidth={1} />
    <Line pts={[[72, 96], [72, 160]]} lit />
    <Line pts={[[124, 174], [196, 174]]} lit />
    <Node box={{ x: 20, y: 68 }} label="USDC arrives" sub="MINTED ON STELLAR" img={CCTP} lit />
    <Node box={{ x: 196, y: 68 }} label="Recipient" sub="NOT READY YET" icon={CircleX} dim />
    <Node box={{ x: 20, y: 160 }} label="Hold" sub="HELD ON-CHAIN" icon={Hourglass} lit />
    <Arrive i={1} box={{ x: 196, y: 160 }} label="Claim" sub="SPONSOR PAYS FEE" icon={Signature} />
  </>,

  // Recorded, never lost: the fallback ladder ends in a plain storage write.
  <>
    <Line pts={[[160, 54], [160, 114]]} lit />
    <Line pts={[[160, 142], [160, 202]]} lit />
    <Tag x={166} y={88}>FALLS BACK</Tag>
    <Tag x={166} y={176}>FALLS BACK</Tag>
    <Node box={{ x: 108, y: 26 }} label="Named handler" sub="FAILS" icon={CircleX} dim />
    <Node box={{ x: 108, y: 114 }} label="Hold" sub="FAILS TOO" icon={Hourglass} dim />
    <Arrive i={2} box={{ x: 108, y: 202 }} label="Unresolved" sub="STORAGE WRITE ONLY" icon={Database} />
  </>,

  // The sender chooses: the instruction names an id in an append-only registry.
  <>
    <Tag x={184} y={52}>REGISTRY · APPEND-ONLY</Tag>
    <Line pts={[[120, 128], [152, 128], [152, 78], [184, 78]]} lit />
    <Line pts={[[152, 128], [184, 128]]} />
    <Line pts={[[152, 128], [152, 178], [184, 178]]} />
    <Node box={{ x: 16, y: 114 }} label="Instruction" sub="HANDLER ID 1" icon={Send} lit />
    <Arrive i={3} box={{ x: 184, y: 64 }} w={120} label="1 · Deposit" sub="BOUND FOR GOOD" icon={Vault} />
    <Node box={{ x: 184, y: 114 }} w={120} label="2 · Hold" sub="BOUND FOR GOOD" icon={Hourglass} />
    <Node box={{ x: 184, y: 164 }} w={120} label="Next id" sub="ANYONE CAN REGISTER" icon={Plus} dim />
  </>,

  // No privileged party: nothing to administer, one value fixed at initialisation.
  <>
    <Line pts={[[160, 68], [160, 88], [68, 88], [68, 110]]} />
    <Line pts={[[68, 138], [68, 150]]} />
    <Line pts={[[68, 178], [68, 190]]} />
    <Line pts={[[160, 68], [160, 88], [252, 88], [252, 150]]} lit />
    <Node box={{ x: 108, y: 40 }} label="skyhook-core" sub="NO OWNER" icon={FileCode} lit />
    <Node box={{ x: 16, y: 110 }} label="Admin key" sub="NONE" icon={Ban} dim />
    <Node box={{ x: 16, y: 150 }} label="Upgrade path" sub="NONE" icon={Ban} dim />
    <Node box={{ x: 16, y: 190 }} label="Whitelist" sub="NONE" icon={Ban} dim />
    <Arrive i={4} box={{ x: 200, y: 150 }} label="CCTP Forwarder" sub="SET ONCE, IMMUTABLE" icon={Lock} />
  </>,

  // Anyone can relay: any relayer gets the same result, and none of them holds the funds.
  <>
    <Line pts={[[120, 66], [160, 66], [160, 128], [200, 128]]} lit />
    <Line pts={[[120, 128], [200, 128]]} />
    <Line pts={[[120, 190], [160, 190], [160, 128]]} />
    <Node box={{ x: 16, y: 52 }} label="Our relayer" sub="PAYS THE FEE" icon={Radio} lit />
    <Node box={{ x: 16, y: 114 }} label="Your relayer" sub="PAYS THE FEE" icon={Radio} />
    <Node box={{ x: 16, y: 176 }} label="Anyone's" sub="PAYS THE FEE" icon={Radio} />
    <Arrive i={5} box={{ x: 200, y: 114 }} label="Skyhook.execute" sub="NO CUSTODY" img={MARK} />
  </>,
];

// The dot's path in each picture: along the lit lines, centre of one node to the next. It is
// drawn before the nodes, so it shows in the gaps and passes behind them.
const ROUTES: Pt[][] = [
  [[160, 62], [160, 194]],
  [[72, 82], [72, 174], [248, 174]],
  [[160, 40], [160, 216]],
  [[68, 128], [152, 128], [152, 78], [244, 78]],
  [[160, 54], [160, 88], [252, 88], [252, 164]],
  [[68, 66], [160, 66], [160, 128], [252, 128]],
];

const EYEBROWS = ['Deposit', 'Hold', 'Fallback', 'Registry', 'Trust', 'Relayer'];

// Hover (desktop), after react.email's component cards: the card lifts 8px up and outward, leaving a dashed
// outline where it was, and carries the shared cursor light and lit border (cursor-glow.tsx).
function Picture({ children, route, i }: { children: ReactNode; route: Pt[]; i: number }) {
  const card = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  // Touch screens have no hover: there a picture plays while it crosses the middle of the screen.
  // That means phones (under 768px) and any screen without hover, such as a tablet. The observer
  // runs everywhere, but only the `touch:` styles and the touch rules below read it.
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '-45% 0px -45% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Pictures on the left lift toward the left, those on the right toward the right.
  const lift = i % 2 ? 'pointer:group-hover:translate-x-2' : 'pointer:group-hover:-translate-x-2';

  return (
    <div
      ref={wrap}
      data-on={on || undefined}
      className="group relative"
      style={{ ['--p2g-loop' as string]: `${loopOf(i).toFixed(2)}s` }}
      onMouseMove={(e) => trackCursor(card.current, e)}
    >
      {/* Faint dots behind the card, as in the flux reference. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 hidden rounded-lg text-(--p2-ink) opacity-[0.06] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)] lg:block"
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />
      {/* Where the card was, shown once it lifts. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden rounded-xl border border-dashed border-(--p2-line-strong) opacity-0 transition-opacity duration-700 ease-[cubic-bezier(.24,.9,.32,1.4)] max-md:block touch:group-data-[on]:opacity-100 touch:group-data-[on]:delay-300 md:block pointer:group-hover:opacity-100"
      />
      <div
        ref={card}
        className={`relative overflow-hidden rounded-xl border border-(--p2-line) bg-(--p2-card) transition-[translate,box-shadow,border-color] duration-[240ms] ease-[cubic-bezier(.36,.66,.6,1)] will-change-[translate] pointer:group-hover:-translate-y-2 pointer:group-hover:border-(--p2-line-strong) pointer:group-hover:shadow-[0_16px_36px_-20px_rgba(20,26,58,0.18)] touch:group-data-[on]:-translate-y-2 touch:group-data-[on]:border-(--p2-line-strong) touch:group-data-[on]:delay-300 touch:group-data-[on]:duration-500 touch:group-data-[on]:shadow-[0_16px_36px_-20px_rgba(20,26,58,0.18)] ${lift}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 text-(--p2-ink) opacity-[0.05] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,black,transparent)]"
          style={{
            backgroundImage:
              'linear-gradient(to bottom, currentColor 1px, transparent 1px), linear-gradient(to right, currentColor 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        />
        <svg viewBox="0 0 320 256" className="relative block h-auto w-full" aria-hidden="true">
          <circle
            r={2.5}
            fill="#155DFC"
            className="p2g-dot"
            style={{ offsetPath: `path('${pathOf(route)}')` }}
          />
          {children}
        </svg>
        <CursorGlow />
      </div>
    </div>
  );
}

export default function Guarantees() {
  return (
    <section className="relative overflow-hidden">
      <style>{`
        @keyframes p2g-move {
          0% { offset-distance: 0%; opacity: 0; }
          8% { opacity: 1; }
          70% { offset-distance: 100%; opacity: 1; }
          78%, 100% { offset-distance: 100%; opacity: 0; }
        }
        @keyframes p2g-arrive {
          0% { opacity: 0; }
          4%, 25% { opacity: 1; }
          32%, 100% { opacity: 0; }
        }
        @keyframes p2g-ring {
          0% { opacity: 0; transform: scale(0.98); }
          6% { opacity: 0.5; }
          26%, 100% { opacity: 0; transform: scale(1.08); }
        }
        .p2g-dot, .p2g-lit, .p2g-pulse { opacity: 0; }
        .p2g-pulse { transform-box: view-box; }
        /* A mouse plays on hover; touch screens play the picture in the middle of the screen
           (data-on). Same queries as the pointer and touch variants in app/global.css. */
        @media (min-width: 768px) and (hover: hover) {
          .group:hover .p2g-lit { animation: p2g-arrive var(--p2g-loop) linear infinite; }
          .group:hover .p2g-pulse { animation: p2g-ring var(--p2g-loop) ease-out infinite; }
          .group:hover .p2g-dot { animation: p2g-move var(--p2g-loop) linear infinite; }
        }
        @media (max-width: 767px), (hover: none) {
          /* The card lifts 0.3s after it reaches the middle, over 0.5s, so the lift is seen
             rather than already done; the dot sets off once it has risen. */
          /* One start offset for all three: the light and pulse add it to their own arrival
             delay (set inline), so a delay in this shorthand would be overridden for them. */
          .group[data-on] { --p2g-start: 0.8s; }
          .group[data-on] .p2g-lit { animation: p2g-arrive var(--p2g-loop) linear infinite; }
          .group[data-on] .p2g-pulse { animation: p2g-ring var(--p2g-loop) ease-out infinite; }
          .group[data-on] .p2g-dot { animation: p2g-move var(--p2g-loop) linear var(--p2g-start) infinite; }
        }
        @media (prefers-reduced-motion: reduce) { .group .p2g-dot, .group .p2g-lit, .group .p2g-pulse { animation: none !important; } }
      `}</style>
      {/* The hairline down the middle, between the two columns. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-(--p2-btn)/[0.05] lg:block"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="py-16 md:py-24">
          <SectionHead
            eyebrow="Guarantees"
            title="Minted funds are never lost, and never cause the transfer to revert"
          />

          <div className="mt-8 space-y-16 md:mt-10 md:space-y-8 lg:mt-10 lg:space-y-8">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className={`grid items-center gap-4 lg:grid-cols-2 lg:gap-10 ${
                  i % 2 ? 'lg:[direction:rtl] lg:[&>*]:[direction:ltr]' : ''
                }`}
              >
                <Picture route={ROUTES[i]} i={i}>
                  {PICTURES[i]}
                </Picture>
                <div className={`${dmSans.className} order-first space-y-2 md:space-y-3 lg:order-none`}>
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="inline-block h-3.5 w-px rounded-full bg-blue-600" />
                    <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-(--p2-muted)">
                      {EYEBROWS[i]}
                    </span>
                  </div>
                  <h3 className="text-2xl font-normal tracking-tight text-(--p2-ink) lg:text-3xl">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-(--p2-muted) md:text-base">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
