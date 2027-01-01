'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

/**
 * A square button showing the current theme: a sun on light, a moon on dark. One tap switches.
 * Used in the landing header, above the docs' "On this page", and in the docs' phone header.
 *
 * State comes from `next-themes`, the same library Fumadocs uses, so every copy stays in sync. It's
 * declared in `package.json` so a Fumadocs update can't remove it.
 *
 * Both icons render and the `.dark` class picks one, so the server HTML never depends on the theme
 * (a label or icon chosen from `resolvedTheme` before mount fails hydration in dark mode).
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle dark mode"
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-fd-border bg-fd-background text-fd-foreground transition-colors hover:bg-fd-accent ${className}`}
    >
      <Sun className="size-[18px] dark:hidden" strokeWidth={1.75} />
      <Moon className="hidden size-[18px] dark:block" strokeWidth={1.75} />
    </button>
  );
}
