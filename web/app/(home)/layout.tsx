import Header from '@/components/landing/header';
import PageGlow from '@/components/landing/page-glow';
import Footer from '@/components/ui/footer';

// The v2 shell: two-line header, the page-length glow, the footer with the v2 wordmark and
// Resources. Colours come from the `--p2-*` variables in app/global.css, which hold both themes;
// the theme is shared with the docs through next-themes.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    // `overflow-x-clip` stops wide decorations scrolling the page sideways on phones, without
    // making this a scroll container. `isolate` keeps the -z-10 glow from sinking under the
    // background.
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-(--p2-bg) text-(--p2-ink) [color-scheme:light] dark:[color-scheme:dark]">
      <PageGlow />
      <Header />
      <main className="grow">{children}</main>
      <Footer border={true} />
    </div>
  );
}
