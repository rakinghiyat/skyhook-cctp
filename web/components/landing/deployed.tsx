'use client';

import { useRef } from 'react';
import { Hourglass, Landmark, Vault, type LucideIcon } from 'lucide-react';
import { CONTRACTS } from '@/components/deployed';
import SectionHead, { dmSans } from './section-head';
import CursorGlow, { trackCursor } from './cursor-glow';

// Deployed: the four contracts as cards stacked one under another, in the Guarantees
// card style (thin border, cursor light, no lift). Addresses come from the live section, so the
// two cannot drift. Each role line restates what README and the flow already say.
const ROLES: Record<string, { role: string; icon?: LucideIcon; img?: string }> = {
  'skyhook-core': { role: 'Reads the instruction in the hook and runs the handler it names.', img: '/mark-v2.svg' },
  'handler-deposit': { role: 'Deposits the arriving USDC into the SEP-56 vault the instruction names.', icon: Vault },
  'handler-hold': { role: 'Holds the USDC until the recipient claims it, with the fee paid by a sponsor.', icon: Hourglass },
  'reference vault': { role: 'Our own deployment of OpenZeppelin’s audited SEP-56 vault, used in the demo.', icon: Landmark },
};

function Address({ id, className }: { id: string; className: string }) {
  return (
    <a
      href={`https://stellar.expert/explorer/testnet/contract/${id}`}
      target="_blank"
      rel="noreferrer"
      title={id}
      className={`shrink-0 font-mono text-[13px] text-(--p2-accent) underline decoration-(--p2-accent)/30 underline-offset-2 transition hover:decoration-(--p2-accent) ${className}`}
    >
      {id.slice(0, 6)}…{id.slice(-6)} ↗
    </a>
  );
}

function Card({ name, id }: { name: string; id: string }) {
  const card = useRef<HTMLDivElement>(null);
  const { role, icon: Icon, img } = ROLES[name];

  return (
    <div
      ref={card}
      onMouseMove={(e) => trackCursor(card.current, e)}
      className="group relative flex flex-col gap-3 overflow-hidden rounded-xl border border-(--p2-line) bg-(--p2-card) px-5 py-4 md:flex-row md:items-center md:gap-8"
    >
      <div className="relative flex min-w-0 grow items-start gap-4 md:items-center md:gap-8">
        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-(--p2-line)">
          {Icon ? (
            <Icon className="size-4 text-(--p2-accent)" strokeWidth={1.75} />
          ) : (
            <img src={img} alt="" className="h-4 w-auto" />
          )}
        </span>
        <div className="relative min-w-0 grow">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-sm font-medium text-(--p2-ink)">{name}</span>
            {/* 440px to md: the link beside the name. Under 440px and from md it is drawn below. */}
            <Address id={id} className="hidden min-[440px]:inline md:hidden" />
          </div>
          <p className="mt-1 text-sm text-(--p2-muted)">{role}</p>
        </div>
      </div>
      <Address id={id} className="relative shrink-0 pl-[52px] min-[440px]:hidden md:inline md:pl-0" />
      <CursorGlow />
    </div>
  );
}

export default function Deployed() {
  return (
    <section className={`${dmSans.className} py-16 md:py-24`}>
      <div className="mx-auto max-w-[1150px] px-5">
        <SectionHead
          eyebrow="Deployed"
          title="Deployed, and checkable"
          desc="Every address below resolves on a public explorer. Testnet only, and not audited."
        />
        <div className="mx-auto mt-10 max-w-5xl space-y-3 md:mt-12">
          {CONTRACTS.map(([name, id]) => (
            <Card key={id} name={name} id={id} />
          ))}
        </div>
      </div>
    </section>
  );
}
