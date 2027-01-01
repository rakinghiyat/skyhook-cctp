import Header from '@/components/landing/header';
import Footer from '@/components/ui/footer';
import PageGlow from '@/components/landing/page-glow';

export const metadata = { title: 'Page not found' };

// Lives at the root so every missing address, /docs ones included, lands here. It repeats the
// home layout's frame because that layout only wraps the pages under (home).
export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-(--p2-bg) text-(--p2-ink) [color-scheme:light]">
      <PageGlow />
      <Header />
      <main className="grow">
        <section className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex min-h-[70svh] flex-col justify-center pb-20 pt-32 text-center">
            <p className="mb-4 text-sm font-semibold text-(--p2-accent)">404</p>
            <h1 className="mb-5 text-4xl font-bold text-(--p2-ink) md:text-5xl">
              This page did not land
            </h1>
            <p className="mx-auto mb-9 max-w-xl text-lg text-(--p2-soft)">
              The address may be mistyped, or the page has moved.
            </p>
            <div className="mx-auto max-w-xs sm:flex sm:max-w-none sm:justify-center">
              <a
                className="btn mb-4 w-full bg-(--p2-btn) text-(--p2-on-btn) shadow-sm hover:bg-(--p2-btn-hover) sm:mb-0 sm:w-auto"
                href="/"
              >
                Back to home
              </a>
              <a
                className="btn w-full bg-(--p2-card) text-(--p2-ink) shadow-sm hover:bg-(--p2-bg) sm:ml-4 sm:w-auto"
                href="/docs"
              >
                Read the docs
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer border={true} />
    </div>
  );
}
