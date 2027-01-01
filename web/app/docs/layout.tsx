import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import DocsHeader from '@/components/ui/docs-header';
import { DocsSidebarTools } from '@/components/ui/docs-socials';
import ThemeToggle from '@/components/ui/theme-toggle';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    // Our own phone header, so the theme toggle can sit between search and sidebar. Below xl, where
    // the TOC column is gone, the sidebar carries X and GitHub bottom right.
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      slots={{ header: DocsHeader }}
      sidebar={{ footer: <DocsSidebarTools /> }}
    >
      {/* From md to xl there is no TOC column and no phone header, so the switch floats top right,
          placed like Fumadocs' own button for opening a collapsed sidebar, top left. */}
      <ThemeToggle className="fixed end-4 top-[calc(--spacing(4)+var(--fd-docs-row-3))] z-10 shadow-lg max-md:hidden xl:hidden" />
      {children}
    </DocsLayout>
  );
}
