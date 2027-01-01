import SwingPlayer from './swing-player';

// Hero after the reference: copy on the left, one 3D object on the right, two buttons. The
// entrance is theirs, measured: at first only the headline and buttons show, close together;
// then the headline moves up and the buttons down, and the body fades in between them.
// The entrance waits (data-hold) until the 3D sequence has loaded, so the words and the object
// move together; SwingPlayer releases it, and gives up waiting after 1.5s.

export default function Hero() {
  return (
    <section data-hold="" className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden pt-[114px]">
      <noscript>
        <style>{`[data-hold] .p2-hero * { animation-play-state: running !important; }`}</style>
      </noscript>
      <style>{`
        @keyframes p2-down { from { transform: translateY(var(--p2-gap)); } to { transform: none; } }
        @keyframes p2-up { from { transform: translateY(calc(var(--p2-gap) * -1)); } to { transform: none; } }
        @keyframes p2-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-24px); } }
        @keyframes p2-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: no-preference) {
          .p2-hero { --p2-gap: 70px; }
          .p2-title { animation: p2-down 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.35s both; }
          .p2-actions { animation: p2-up 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.35s both; }
          .p2-body { animation: p2-in 1s cubic-bezier(0.16, 1, 0.3, 1) 0.6s both; }
          [data-hold] .p2-hero > * { animation-play-state: paused; }
          .p2-float { animation: p2-float 6s ease-in-out infinite; }
        }
      `}</style>
      <div className="mx-auto grid w-full max-w-[1150px] items-center gap-14 px-5 pt-8 pb-16 min-[1000px]:grid-cols-[minmax(0,620px)_1fr] min-[1000px]:gap-6">
        {/* After circle.com/cross-chain-transfer-protocol: under 1000px one column, swing on top,
            text always left aligned. Under 800px the column is full width with a 44px headline;
            from 800px it narrows to 5/6, centred, and the headline takes its full 78px. */}
        <div className="p2-hero min-[800px]:mx-auto min-[800px]:w-5/6 min-[1000px]:w-auto">
          <h1 className="p2-title text-[44px] leading-[1.1] font-semibold tracking-[-1.5px] text-(--p2-ink) min-[800px]:text-[78px]">
            USDC that does something the moment it lands
          </h1>
          <p className="p2-body mt-4 max-w-[560px] text-[21px] leading-[1.3] min-[800px]:text-2xl tracking-[-0.5px] text-(--p2-ink)">
            Circle&rsquo;s CCTP delivers native USDC to Stellar but does not execute hooks. Skyhook
            runs them: deposit into a vault on arrival, or hold the funds until the recipient can
            claim them.
          </p>
          {/* Under 800px the buttons stack, each as wide as the column. */}
          <div className="p2-actions mt-8 flex flex-col gap-3 min-[800px]:flex-row min-[800px]:gap-4">
            <a
              href="/docs"
              className="inline-flex h-11 items-center justify-center rounded-lg border-[1.5px] border-(--p2-btn) bg-(--p2-btn) px-5 text-base font-bold tracking-[-0.64px] text-(--p2-on-btn) transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] hover:border-(--p2-btn-hover) hover:bg-(--p2-btn-hover)"
            >
              Read the docs
            </a>
            <a
              href="/claim"
              className="inline-flex h-11 items-center justify-center rounded-lg border-[1.5px] border-(--p2-btn) px-5 text-base font-bold tracking-[-0.64px] text-(--p2-ink) transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] hover:border-(--p2-btn-hover) hover:bg-(--p2-btn-hover) hover:text-(--p2-on-btn)"
            >
              Claim held funds
            </a>
          </div>
        </div>
        {/* The resting frame (the last) sits 4% right of its canvas centre (alpha bbox 194-1390 of
            1468), so the centred column nudges it back. Under 800px the canvas is wider than the
            column (the object fills ~81% of it), centred by the grid; the section clips the rest. */}
        <SwingPlayer className="p2-float order-first w-[112%] justify-self-center -translate-x-[4%] min-[800px]:w-5/6 min-[1000px]:order-none min-[1000px]:w-[calc(100%+4cm)] min-[1000px]:translate-x-0" />
      </div>
    </section>
  );
}
