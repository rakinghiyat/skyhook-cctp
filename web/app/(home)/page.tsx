import Hero from '@/components/landing/hero';
import Flow from '@/components/landing/flow';
import Integrate from '@/components/landing/integrate';
import Guarantees from '@/components/landing/guarantees';
import Deployed from '@/components/landing/deployed';
import Decor, { type Piece } from '@/components/landing/decor';

// The clay pieces beside each section, after circle.com's CCTP page: small groups that overlap,
// one sharp piece with a blurred one behind, and a different arrangement in every section.
// Pieces that overlap share a speed so they stay together; the blurred ones drift faster.
const d = (name: string) => `/images/3d/decor/${name}.webp`;
const DECOR: Record<string, Piece[]> = {
  // A stack high on the left beside the heading; a pair lower on the right.
  // The ribbon and the channels tile never share a section.
  flow: [
    { src: d('ribbon'), side: 'left', top: '300px', width: 120, gap: 170, far: true, speed: 0.2 },
    { src: d('tile-payload'), side: 'left', top: '30px', width: 140, gap: 50, speed: 0.1 },
    { src: d('coin-silver'), side: 'left', top: '140px', width: 100, gap: 10, speed: 0.1 },
    { src: d('ring-lilac'), side: 'right', top: '54px', width: 70, gap: 150, far: true, speed: 0.2 },
    { src: d('coin-stack'), side: 'right', top: '114px', width: 130, gap: 40, speed: 0.12 },
  ],
  // Both sides level with the heading: a pair on the right, a diagonal pair on the left.
  integrate: [
    { src: d('coin-blue'), side: 'right', top: '60px', width: 70, gap: 150, far: true, speed: 0.2 },
    { src: d('tile-hook'), side: 'right', top: '110px', width: 150, gap: 30, speed: 0.08 },
    { src: d('tile-channels'), side: 'left', top: '192px', width: 135, gap: 40, speed: 0.1 },
    { src: d('ring-lilac'), side: 'left', top: '292px', width: 90, gap: -10, speed: 0.1 },
  ],
  // The tall section: three groups stepping down, left, right, left.
  guarantees: [
    { src: d('ring-lilac'), side: 'left', top: '-83px', width: 70, gap: 140, far: true, speed: 0.2 },
    { src: d('ring-mint'), side: 'right', top: '60px', width: 110, gap: 60, speed: 0.1 },
    { src: d('coin-silver'), side: 'right', top: '185px', width: 52, gap: 180, far: true, blur: 2, speed: 0.1 },
    { src: d('tile-ladder'), side: 'left', top: '-23px', width: 125, gap: 20, speed: 0.1 },
    { src: d('ribbon-tilt'), side: 'right', top: '43%', width: 120, gap: 130, far: true, speed: 0.2 },
    { src: d('ball'), side: 'right', top: '48%', width: 90, gap: 40, speed: 0.1 },
    { src: d('ring-mint'), side: 'left', top: 'calc(80% - 45px)', width: 90, gap: 115, far: true, speed: 0.2 },
    { src: d('coin-blue'), side: 'left', top: '80%', width: 90, gap: 60, speed: 0.12 },
  ],
  // After Circle's pricing block: a pair level with the heading, the other side lower.
  deployed: [
    { src: d('tile-ring'), side: 'left', top: '110px', width: 140, gap: 50, speed: 0.1 },
    { src: d('coin-blue'), side: 'left', top: '210px', width: 80, gap: 20, speed: 0.1 },
    { src: d('tile-payload'), side: 'right', top: '80px', width: 80, gap: 150, far: true, speed: 0.2 },
    { src: d('coin-stack'), side: 'right', top: '370px', width: 120, gap: 50, speed: 0.12 },
  ],
};

export const metadata = {
  // `absolute` skips the root template, which would add "| Skyhook" a second time.
  title: { absolute: 'Skyhook: CCTP hooks on Stellar' },
  description:
    'The execution layer for CCTP hooks on Stellar, so USDC does something the moment it lands.',
  // The brand banner, cropped to 1200x630, so a shared link shows a preview.
  openGraph: {
    title: 'Skyhook: CCTP hooks on Stellar',
    description: 'The execution layer for CCTP hooks on Stellar, so USDC does something the moment it lands.',
    images: '/og.png',
  },
  twitter: { card: 'summary_large_image', images: '/og.png' },
};

export default function Home() {
  return (
    <>
      <Hero />
      {/* 114px: the fixed two-line header, so a section link lands below it. */}
      <section id="how-it-works" className="relative isolate scroll-mt-[114px]">
        <Decor pieces={DECOR.flow} />
        <Flow />
      </section>
      <section id="integrate" className="relative isolate scroll-mt-[114px]">
        <Decor pieces={DECOR.integrate} />
        <Integrate />
      </section>
      <section id="guarantees" className="relative isolate scroll-mt-[114px]">
        <Decor pieces={DECOR.guarantees} />
        <Guarantees />
      </section>
      <section id="deployed" className="relative isolate scroll-mt-[114px]">
        <Decor pieces={DECOR.deployed} />
        <Deployed />
      </section>
    </>
  );
}
