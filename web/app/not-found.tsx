import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageGlow from '@/components/page-glow';

export const metadata = { title: 'Page not found' };

// Lives at the root so every missing address, /docs ones included, lands here. It repeats the
// home layout's frame because that layout only wraps the pages under (home). No `data-aos`: AOS
// is started by that layout, so animated elements would stay hidden here.
export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-gray-50 text-gray-900 [color-scheme:light]">
      <PageGlow />
      <Header />
      <main className="grow">
        <section className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex min-h-[70svh] flex-col justify-center pb-20 pt-32 text-center">
            <p className="mb-4 text-sm font-semibold text-blue-600">404</p>
            <h1 className="mb-5 text-4xl font-bold text-gray-900 md:text-5xl">
              This page did not land
            </h1>
            <p className="mx-auto mb-9 max-w-xl text-lg text-gray-600">
              The address may be mistyped, or the page has moved.
            </p>
            <div className="mx-auto max-w-xs sm:flex sm:max-w-none sm:justify-center">
              <a
                className="btn mb-4 w-full bg-gray-900 text-white shadow-sm hover:bg-gray-800 sm:mb-0 sm:w-auto"
                href="/"
              >
                Back to home
              </a>
              <a
                className="btn w-full bg-white text-gray-800 shadow-sm hover:bg-gray-50 sm:ml-4 sm:w-auto"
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
