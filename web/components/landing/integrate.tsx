'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import SectionHead from './section-head';

// Integrate: the section sits on the page's light ground and only the code window stays dark. The code an
// app writes is on the left, what then happens on each chain on the right, one step at a time. Every hash below is a real Testnet run from
// docs/EVIDENCE.md: the Deposit run of 2026-12-24 and the Hold recording of 2026-09-30.

type Mode = 'deposit' | 'hold';

const CODE: Record<Mode, string[]> = {
  deposit: [
    'import {',
    '  buildInstruction, depositParams, buildBurnParameters,',
    '} from "@skyhook-cctp/sdk";',
    '',
    '// handler 1 = Deposit. The vault address travels in the instruction.',
    'const instruction = buildInstruction(RECIPIENT, 1, depositParams(VAULT));',
  ],
  hold: [
    'import {',
    '  buildInstruction, buildBurnParameters,',
    '} from "@skyhook-cctp/sdk";',
    '',
    '// handler 2 = Hold. Claimable later, with the fee paid by a sponsor.',
    'const instruction = buildInstruction(RECIPIENT, 2);',
  ],
};

const SHARED = [
  '',
  'const burn = buildBurnParameters({',
  '  amount: 1_000_000n,',
  '  forwarder: FORWARDER,',
  '  forwardRecipient: SKYHOOK_CORE,',
  '  burnToken: USDC,',
  '  instruction,',
  '});',
  '',
  '// after approving TOKEN_MESSENGER for the amount',
  'await walletClient.writeContract({',
  '  address: TOKEN_MESSENGER,',
  '  abi: tokenMessengerAbi,',
  '  functionName: "depositForBurnWithHook",',
  '  args: burn.args,',
  '});',
];

type Step = {
  tab: string;
  where: string;
  text: string;
  note: string;
  hash?: string;
  href?: string;
  lines: number[];
};

const tx = (h: string) => `https://stellar.expert/explorer/testnet/tx/${h}`;
const short = (h: string) => `${h.slice(0, 8)}…${h.slice(-4)}`;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const BUILD = [4, 5, ...range(7, 13)];
const BURN = range(15, 21);

const STEPS: Record<Mode, Step[]> = {
  deposit: [
    { tab: 'Build', where: 'Your app', text: 'Instruction: handler 1, vault CAY6UNOO…7IB4', note: 'Wrapped in Circle’s hook frame, addressed to Skyhook.', lines: BUILD },
    { tab: 'Burn', where: 'Arc Testnet', text: 'depositForBurnWithHook, 1 USDC', note: 'The hook rides along with the burn.', hash: '0xbc5acf8512767c622339924afbe496cf3fcce15d86d154d176d46d4ffaef42aa', lines: BURN },
    { tab: 'Attest', where: 'Circle', text: 'Attestation signed', note: 'A relayer picks it up. Anyone can run one.', lines: [] },
    { tab: 'Execute', where: 'Stellar Testnet', text: 'Skyhook.execute → mint_and_forward → handler-deposit', note: 'Mint and instruction run in one transaction.', hash: '0e811ddf2e23b201e870a1aa705ce56dd31f578052b28f8c258a3151a57697f0', href: tx('0e811ddf2e23b201e870a1aa705ce56dd31f578052b28f8c258a3151a57697f0'), lines: [] },
    { tab: 'Arrive', where: 'Recipient', text: 'Deposited. Vault shares 5.0 → 6.0', note: 'Already in the vault. No USDC trustline needed.', lines: [] },
  ],
  hold: [
    { tab: 'Build', where: 'Your app', text: 'Instruction: handler 2, recipient GAHWJY4G…DOL7', note: 'This recipient has no USDC trustline yet.', lines: BUILD },
    { tab: 'Burn', where: 'Arc Testnet', text: 'depositForBurnWithHook, 1 USDC', note: 'The hook rides along with the burn.', hash: '0xbc8414004e334787dc66f87b2f385e0983186fe7a1307d72e26a93ea86552430', lines: BURN },
    { tab: 'Attest', where: 'Circle', text: 'Attestation signed', note: 'A relayer picks it up. Anyone can run one.', lines: [] },
    { tab: 'Execute', where: 'Stellar Testnet', text: 'Skyhook.execute → mint_and_forward → handler-hold', note: 'The transfer does not revert.', hash: '1de7b57d84b553193f131de4fe7252fb9df84c109e3648e1a3cd00170a5c7f2b', href: tx('1de7b57d84b553193f131de4fe7252fb9df84c109e3648e1a3cd00170a5c7f2b'), lines: [] },
    { tab: 'Arrive', where: 'Recipient', text: 'Held: 1 USDC, claimable', note: 'Claimed later from /claim, fee paid by the sponsor.', hash: '76d1d04d7ac9be5a0d2a43d7b1c01209ff7d7fc9a887a10c0f799c9749cecd77', href: tx('76d1d04d7ac9be5a0d2a43d7b1c01209ff7d7fc9a887a10c0f799c9749cecd77'), lines: [] },
  ],
};

// The send.js window's colours. DARK is the window as it first was, LIGHT the light one; THEMED,
// in use, is LIGHT with DARK under `dark:`, so dark mode gets the original dark window
// (on the docs' dark card colour rather than its navy). Full class
// strings, so Tailwind finds them in the source.
const DARK = {
  window: 'bg-[#0D1426] text-slate-100 ring-black/10',
  rule: 'border-white/10',
  light: 'bg-white/15', // the three window dots
  muted: 'text-slate-400',
  faint: 'text-slate-500',
  strong: 'text-white',
  comment: 'text-slate-500',
  string: 'text-emerald-300',
  keyword: 'text-sky-300',
  sdk: 'text-blue-300',
  litLine: 'bg-blue-500/10',
  selector: 'bg-white/[0.06] ring-white/10',
  dotDone: 'bg-[#5FE6F4]',
  dotNow: 'bg-blue-400',
  dotNext: 'bg-white/20',
  link: 'text-blue-300 hover:text-blue-200',
  tabOn: 'bg-white/10 text-white',
  tabOff: 'text-slate-400 hover:text-white',
};

const LIGHT: typeof DARK = {
  window: 'bg-(--p2-card) text-(--p2-ink) ring-(--p2-line)',
  rule: 'border-(--p2-line)',
  light: 'bg-(--p2-line-strong)',
  muted: 'text-(--p2-muted)',
  faint: 'text-(--p2-faint)',
  strong: 'text-(--p2-ink)',
  comment: 'text-(--p2-faint)',
  string: 'text-emerald-600',
  keyword: 'text-sky-700',
  sdk: 'text-(--p2-accent)',
  litLine: 'bg-blue-600/[0.06]',
  selector: 'bg-blue-600/[0.06] ring-blue-600/15',
  dotDone: 'bg-cyan-400',
  dotNow: 'bg-blue-500',
  dotNext: 'bg-(--p2-line-strong)',
  link: 'text-(--p2-accent) hover:text-(--p2-accent)',
  tabOn: 'bg-blue-600/[0.07] text-(--p2-accent)',
  tabOff: 'text-(--p2-muted) hover:text-(--p2-ink)',
};

const THEMED: typeof DARK = {
  window: 'bg-(--p2-card) text-(--p2-ink) ring-(--p2-line) dark:bg-(--p2-card) dark:text-slate-100 dark:ring-white/10',
  rule: 'border-(--p2-line) dark:border-white/10',
  light: 'bg-(--p2-line-strong) dark:bg-white/15',
  muted: 'text-(--p2-muted) dark:text-slate-400',
  faint: 'text-(--p2-faint) dark:text-slate-500',
  strong: 'text-(--p2-ink) dark:text-white',
  comment: 'text-(--p2-faint) dark:text-slate-500',
  string: 'text-emerald-600 dark:text-emerald-300',
  keyword: 'text-sky-700 dark:text-sky-300',
  sdk: 'text-(--p2-accent) dark:text-blue-300',
  litLine: 'bg-blue-600/[0.06] dark:bg-blue-500/10',
  selector: 'bg-blue-600/[0.06] ring-blue-600/15 dark:bg-white/[0.06] dark:ring-white/10',
  dotDone: 'bg-cyan-400 dark:bg-[#5FE6F4]',
  dotNow: 'bg-blue-500 dark:bg-blue-400',
  dotNext: 'bg-(--p2-line-strong) dark:bg-white/20',
  link: 'text-(--p2-accent) hover:text-(--p2-accent) dark:text-blue-300 dark:hover:text-blue-200',
  tabOn: 'bg-blue-600/[0.07] text-(--p2-accent) dark:bg-white/10 dark:text-white',
  tabOff: 'text-(--p2-muted) hover:text-(--p2-ink) dark:text-slate-400 dark:hover:text-white',
};

const C = THEMED;

// Just enough highlighting to read: comments, strings, and the SDK's own names.
function Line({ text }: { text: string }) {
  if (text.trimStart().startsWith('//')) return <span className={C.comment}>{text}</span>;
  const parts = text.split(/("[^"]*")/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('"') ? (
          <span key={i} className={C.string}>{p}</span>
        ) : (
          <span key={i}>
            {p.split(/\b(import|from|const|await|buildInstruction|depositParams|buildBurnParameters)\b/g).map((w, j) =>
              ['import', 'from', 'const', 'await'].includes(w) ? (
                <span key={j} className={C.keyword}>{w}</span>
              ) : ['buildInstruction', 'depositParams', 'buildBurnParameters'].includes(w) ? (
                <span key={j} className={C.sdk}>{w}</span>
              ) : (
                w
              ),
            )}
          </span>
        ),
      )}
    </>
  );
}


const STEP_MS = 2200; // every step, the last one included
const RUN_MS = (n: number) => n * STEP_MS;
const OTHER: Record<Mode, Mode> = { deposit: 'hold', hold: 'deposit' };

export default function Integrate() {
  const [mode, setMode] = useState<Mode>('deposit');
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0); // bumps on every restart, so the progress ring restarts
  const [ringFrom, setRingFrom] = useState(0); // the step the ring restarted at

  const steps = STEPS[mode];
  const code = [...CODE[mode], ...SHARED];
  const lit = steps[active].lines;

  // Reduced motion: show the finished run and never start the timer.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setActive(steps.length - 1);
    }
  }, [steps.length]);

  // Steps advance on their own; after the last one the other mode plays, Deposit then Hold.
  useEffect(() => {
    if (!playing) return;
    const last = active === steps.length - 1;
    const t = setTimeout(
      () => {
        if (last) {
          setMode((m) => OTHER[m]);
          setActive(0);
          setRingFrom(0);
          setRun((r) => r + 1);
        } else setActive(active + 1);
      },
      STEP_MS,
    );
    return () => clearTimeout(t);
  }, [active, playing, steps.length]);

  const pickMode = (m: Mode) => {
    setMode(m);
    setActive(0);
    setPlaying(true);
    setRingFrom(0);
    setRun((r) => r + 1);
  };

  // The selector is one box that slides to the active step. The steps never change size, so
  // nothing below them moves; every note is always shown.
  const list = useRef<HTMLOListElement>(null);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const ol = list.current;
      const li = ol?.children[active] as HTMLElement | undefined;
      // li.offsetTop counts from the <ol> (it is positioned); the box sits in the <ol>'s parent.
      if (ol && li) setBox({ top: ol.offsetTop + li.offsetTop, height: li.offsetHeight });
    };
    measure();
    // Re-measure when text reflows (web font arriving, width change).
    const ro = new ResizeObserver(measure);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [active, mode]);

  return (
    <section className="py-24 md:py-32">
      <style>{`
        /* The border of the playing tab draws clockwise from the top centre over one run. A stroke
           with pathLength 1, not a conic gradient: a conic sweep moves by angle, so on a wide pill it
           raced along the long edges and crawled round the ends. This moves by length. */
        @keyframes p2i-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .p2i-ring path { stroke-dasharray: 1; animation: p2i-draw var(--p2i-d) linear both; animation-delay: inherit; }
        @media (prefers-reduced-motion: reduce) { .p2i-ring path { animation: none; stroke-dashoffset: 0; } }
      `}</style>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHead
          eyebrow="Integrate"
          title="One instruction in your app. The rest happens on arrival."
          desc="Build the instruction, burn with it attached, and Skyhook runs it on Stellar in the same transaction that mints the USDC."
        />

        <div className="mt-10 flex justify-center">
          <div className="relative inline-flex gap-1 rounded-xl bg-(--p2-card) p-1 ring-1 ring-(--p2-line)" role="tablist">
            {/* One pill for the selected tab: it slides between the two (equal-width) tabs and
                carries the progress ring, which restarts on every run. */}
            <span
              aria-hidden="true"
              className={`absolute inset-y-1 left-1 w-24 rounded-lg bg-blue-600/[0.07] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                mode === 'hold' ? 'translate-x-[calc(100%+0.25rem)]' : ''
              }`}
            >
              {playing && (
                <svg
                  key={run}
                  className="p2i-ring absolute inset-0 size-full overflow-visible"
                  viewBox="0 0 96 38"
                  preserveAspectRatio="none"
                  // Starting mid-way when a step was picked: the ring shows where the run is.
                  style={{ ['--p2i-d' as string]: `${RUN_MS(steps.length)}ms`, animationDelay: `-${ringFrom * STEP_MS}ms` }}
                >
                  {/* The pill's own outline (96 x 38, 8px corners), inset half the stroke, from the top centre. */}
                  <path
                    d="M48 .75H88A7.25 7.25 0 0 1 95.25 8V30A7.25 7.25 0 0 1 88 37.25H8A7.25 7.25 0 0 1 .75 30V8A7.25 7.25 0 0 1 8 .75Z"
                    pathLength={1}
                    fill="none"
                    stroke="#155DFC"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
            </span>
            {(['deposit', 'hold'] as Mode[]).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => pickMode(m)}
                className={`relative w-24 rounded-lg py-2 text-sm font-medium capitalize transition-colors duration-300 ${
                  mode === m ? 'text-(--p2-accent)' : 'text-(--p2-ink) hover:text-(--p2-accent)'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className={`mt-8 overflow-hidden rounded-xl ring-1 ${C.window}`}>
          <div className={`flex items-center justify-between border-b px-4 py-3 ${C.rule}`}>
            <div className="flex gap-1.5" aria-hidden="true">
              <span className={`size-3 rounded-full ${C.light}`} />
              <span className={`size-3 rounded-full ${C.light}`} />
              <span className={`size-3 rounded-full ${C.light}`} />
            </div>
            <span className={`font-mono text-xs ${C.muted}`}>send.js</span>
            <span className="w-12" />
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <pre className={`overflow-x-auto border-b p-5 font-mono text-[12px] leading-6 sm:text-[13px] lg:border-b-0 lg:border-r ${C.rule}`}>
              {/* The import (lines 0 to 2) never dims, and a step with no lines of its own dims nothing. */}
              {code.map((l, i) => (
                <div
                  key={i}
                  className={`-mx-5 px-5 transition-colors duration-300 ${
                    lit.includes(i) ? C.litLine : lit.length === 0 || i < 3 ? '' : 'opacity-40'
                  }`}
                >
                  <Line text={l || ' '} />
                </div>
              ))}
            </pre>

            <div className="relative p-5">
              {box && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-5 rounded-lg ring-1 transition-[top,height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${C.selector}`}
                  style={{ top: box.top, height: box.height }}
                />
              )}
              <ol ref={list} className="relative space-y-1" aria-live="polite">
                {steps.map((s, i) => {
                  const done = i < active;
                  const now = i === active;
                  return (
                    <li
                      key={s.tab}
                      className={`rounded-lg px-4 py-3 transition-opacity duration-500 ${i > active ? 'opacity-45' : ''}`}
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`size-2 rounded-full transition-colors duration-300 ${
                            done || (now && i === steps.length - 1)
                              ? C.dotDone
                              : now
                                ? `animate-pulse ${C.dotNow}`
                                : C.dotNext
                          }`}
                        />
                        <span className={`font-mono ${C.muted}`}>{s.where}</span>
                      </div>
                      <div className={`mt-1 font-mono text-sm ${C.strong}`}>{s.text}</div>
                      <div className={`mt-1 flex flex-wrap gap-x-3 text-[13px] ${C.muted}`}>
                        <span>{s.note}</span>
                        {s.hash &&
                          (s.href ? (
                            <a className={`font-mono ${C.link}`} href={s.href} target="_blank" rel="noreferrer">
                              {short(s.hash)} ↗
                            </a>
                          ) : (
                            <span className={`font-mono ${C.faint}`}>{short(s.hash)}</span>
                          ))}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <div className={`flex flex-wrap justify-center gap-0.5 border-t p-2 sm:gap-1 ${C.rule}`}>
            {steps.map((s, i) => (
              <button
                key={s.tab}
                onClick={() => {
                  // Jump to the step and keep playing from there.
                  setActive(i);
                  setPlaying(true);
                  setRingFrom(i);
                  setRun((r) => r + 1);
                }}
                className={`rounded-lg px-2.5 py-2 text-sm transition sm:px-4 ${
                  i === active ? C.tabOn : C.tabOff
                }`}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-center text-sm text-(--p2-muted)">
          Real Testnet runs: Deposit on 24 Dec 2026, Hold on 30 Sep 2026.
        </p>
      </div>
    </section>
  );
}
