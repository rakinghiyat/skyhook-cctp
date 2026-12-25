import Hero from '@/components/hero';
import Steps from '@/components/steps';
import Guarantees from '@/components/guarantees';
import Deployed from '@/components/deployed';
import Cta from '@/components/cta';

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
      <Steps />
      <Guarantees />
      <Cta />
      <Deployed />
    </>
  );
}
