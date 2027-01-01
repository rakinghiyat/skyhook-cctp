import { RootProvider } from 'fumadocs-ui/provider/next';
import { Analytics } from '@vercel/analytics/next';
import './global.css';
import { Figtree } from 'next/font/google';
import type { Metadata } from 'next';
import { siteUrl } from '@/lib/shared';

// Circle uses Circular XX, a licensed font. Figtree is the closest free match: geometric,
// double-storey `a`, single-storey `g`, tall x-height.
const figtree = Figtree({ subsets: ['latin'], display: 'swap' });

// metadataBase is where Open Graph images resolve from. Without it Next uses localhost, and link
// previews (like the demo video post on X) break.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Skyhook', template: '%s | Skyhook' },
  description:
    'The execution layer for CCTP hooks on Stellar, so USDC does something the moment it lands.',
  // The v2 mark: SVG for browsers that take it, .ico (16/32/48) for the rest, and a 180px PNG on
  // white for iOS home screens. From brand/v2/favicon.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={figtree.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        {/* Light by default, since the brand was designed on white. Docs readers can still
            switch to dark. */}
        <RootProvider theme={{ defaultTheme: 'light' }}>{children}</RootProvider>
        {/* Visitor counts. Cookieless, and it sends nothing in development. */}
        <Analytics />
      </body>
    </html>
  );
}
