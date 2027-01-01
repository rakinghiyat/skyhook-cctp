import Link from 'next/link';
import FooterLogo from './footer-logo';

// The template's footer on its twelve-column grid. Columns are named for what readers look for.
const REPO = 'https://github.com/rakinghiyat/skyhook-cctp';
const DEMO = 'https://youtu.be/p1HCBR21vbo';

// What Skyhook was built on, the first link column. Each link checked live on 2027-01-01.
const RESOURCES: [string, string][] = [
  ['CCTP on Stellar', 'https://developers.circle.com/cctp/references/stellar'],
  ['Stellar docs', 'https://developers.stellar.org/docs'],
  ['SEP-56 vaults', 'https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0056.md'],
  ['OpenZeppelin vault', 'https://docs.openzeppelin.com/stellar-contracts/tokens/vault/vault'],
  ['Arc docs', 'https://docs.arc.io'],
];

export default function Footer({ border = false }: { border?: boolean }) {
  return (
    // `relative` and `bg-(--p2-surface)` cover the page glow, so the colour stops cleanly here.
    <footer className="relative bg-(--p2-surface)">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          className={`grid grid-cols-2 gap-x-6 gap-y-8 pb-5 pt-8 sm:grid-cols-12 sm:gap-10 md:pb-6 md:pt-12 ${
            // No rule in dark mode: the light gradient reads as a bright line on the dark page.
            border
              ? 'border-t dark:border-t-0 [border-image:linear-gradient(to_right,transparent,var(--color-slate-200),transparent)1]'
              : ''
          }`}
        >
          {/* 1st block */}
          <div className="col-span-2 space-y-2 sm:col-span-12 lg:col-span-4">
            <div>
              <FooterLogo />
            </div>
            <div className="text-sm text-(--p2-soft)">
              The execution layer for CCTP hooks on Stellar.
            </div>
          </div>

          {/* Both link columns in one cell: centred on a phone, pushed right from `lg`. */}
          <div className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-8 sm:col-span-12 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-[86px] lg:col-span-8 lg:justify-end lg:pr-5">
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Resources</h3>
              <ul className="space-y-2 text-sm">
                {RESOURCES.map(([label, href]) => (
                  <li key={href}>
                    <a className="text-(--p2-soft) transition hover:text-(--p2-ink)" href={href} target="_blank" rel="noreferrer">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3rd block */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Protocol</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    className="text-(--p2-soft) transition hover:text-(--p2-ink)"
                    href="/docs#instruction-format"
                  >
                    Instruction format
                  </Link>
                </li>
                <li>
                  <Link className="text-(--p2-soft) transition hover:text-(--p2-ink)" href="/claim">
                    Claim held funds
                  </Link>
                </li>
                <li>
                  <a
                    className="text-(--p2-soft) transition hover:text-(--p2-ink)"
                    href="https://stellar.expert/explorer/testnet/contract/CCOMST7FEDLYJ5MXZTVKVKMK43AQP2U2AZEZRHE3XHYO6UF6LKC2654F"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Contracts
                  </a>
                </li>
              </ul>
            </div>

            {/* 4th block */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Project</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    className="text-(--p2-soft) transition hover:text-(--p2-ink)"
                    href={DEMO}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Demo video
                  </a>
                </li>
                <li>
                  <a
                    className="text-(--p2-soft) transition hover:text-(--p2-ink)"
                    href={REPO}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Repository
                  </a>
                </li>
                <li>
                  <a
                    className="text-(--p2-soft) transition hover:text-(--p2-ink)"
                    href={`${REPO}/blob/main/LICENSE`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Apache-2.0
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* The second line lists properties. Not "non-custodial": Hold does keep USDC until it's
            claimed. "No admin key" is the accurate version (nobody can take the funds).

            No "All rights reserved" either. It contradicts the Apache-2.0 licence. */}
        <div className="flex flex-col items-center gap-0.5 pb-6 text-center text-xs text-(--p2-faint) sm:flex-row sm:justify-between sm:gap-1 sm:text-left sm:text-sm sm:text-(--p2-soft)">
          <div>&copy; {new Date().getFullYear()} Skyhook &middot; Apache-2.0</div>
          <div className="text-(--p2-faint) sm:text-(--p2-faint)">
            No admin key &middot; Permissionless &middot; Stellar Testnet
          </div>
        </div>
      </div>
    </footer>
  );
}
