'use client';

import { use, useEffect, useId, useState } from 'react';
import { useTheme } from 'next-themes';

// Draws ```mermaid blocks from the READMEs, so /docs shows the same diagram GitHub does.
// Rendered only in the browser: mermaid needs the DOM, and the theme is known only after mount.
export function Mermaid({ chart }: { chart: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <MermaidContent chart={chart} />;
}

const cache = new Map<string, Promise<unknown>>();

function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as Promise<T>;
}

function MermaidContent({ chart }: { chart: string }) {
  const id = useId().replaceAll(':', '');
  const { resolvedTheme } = useTheme();
  const { default: mermaid } = use(once('mermaid', () => import('mermaid')));

  // The `base` theme with our blue, not mermaid's default lavender, so the diagrams match the
  // landing page. Light: #155DFC on a pale blue fill. Dark: a lighter blue that reads on slate.
  const dark = resolvedTheme === 'dark';
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    themeVariables: dark
      ? {
          darkMode: true,
          background: 'transparent',
          primaryColor: '#0F1B3D',
          primaryBorderColor: '#4C8DFF',
          primaryTextColor: '#E5E7EB',
          lineColor: '#4C8DFF',
          textColor: '#E5E7EB',
          edgeLabelBackground: '#0B1224',
        }
      : {
          background: 'transparent',
          primaryColor: '#EEF4FF',
          primaryBorderColor: '#155DFC',
          primaryTextColor: '#141A3A',
          lineColor: '#155DFC',
          textColor: '#141A3A',
          edgeLabelBackground: '#FFFFFF',
        },
  });

  const { svg } = use(
    once(`${resolvedTheme}:${chart}`, () => mermaid.render(`m${id}`, chart)),
  );

  // Mermaid sizes every box with Arimo/Arial metrics, not the page font. Draw the text in that
  // font too, or Figtree runs wider and spills out of the boxes.
  return (
    <div
      className="my-6 flex justify-center [&_svg]:[font-family:Arimo,Arial,'Liberation_Sans',Helvetica,sans-serif]"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
