// page.jsx is a client component and cannot export metadata, so its title is set here.
export const metadata = {
  title: 'Claim held funds',
  description: 'Claim USDC held for you on Stellar. Sign in Varial, the sponsor pays the fee.',
  openGraph: {
    title: 'Claim held funds | Skyhook',
    description: 'Claim USDC held for you on Stellar. Sign in Varial, the sponsor pays the fee.',
    images: '/og.png',
  },
  twitter: { card: 'summary_large_image', images: '/og.png' },
};

export default function ClaimLayout({ children }: { children: React.ReactNode }) {
  return children;
}
