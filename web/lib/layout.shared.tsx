import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

/**
 * Layout options for the docs pages only. The landing and claim pages use the template's own
 * header. The docs show their own wordmark (lockup plus DOCS) so readers know where they are.
 *
 * `themeSwitch.enabled: false` is on purpose, and there is no `githubUrl` or icon link: the switch,
 * X and GitHub are drawn above "On this page", and below xl at the top of the sidebar
 * (`components/ui/docs-socials.tsx`).
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center">
          {/* Brand v2: the gradient mark with black text in light mode, white in dark. Two files,
              not one with `invert`, which would also flip the mark's colours. */}
          <img src="/docs-wordmark-v2-black.png" alt="Skyhook Docs" className="h-9 w-auto dark:hidden" />
          <img src="/docs-wordmark-v2-white.png" alt="Skyhook Docs" className="hidden h-9 w-auto dark:block" />
        </span>
      ),
    },
    links: [
      { text: 'Claim', url: '/claim' },
    ],
    themeSwitch: { enabled: false },
  };
}
