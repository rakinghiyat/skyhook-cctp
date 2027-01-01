"use client";
// The claim page (/claim). The recipient signs and a sponsor pays. The sponsor's fee bump can't
// change the transaction inside it, so paying the fee gives no power over the money. The page
// shows the XLM balance before and after, to prove the recipient spent none.
//
// Layout after the landing hero: two columns, the cradle (a bowl catching a coin, the Hold
// asset) on the right.
import { useRef, useState } from "react";
import { buildClaimTransaction, heldAmount, explainClaimError } from "@skyhook-cctp/sdk";
import { CONFIG, formatUsdc } from "@/lib/skyhook";
import { connect, sign, INSTALL_URL } from "@/lib/varial";
import CursorGlow, { trackCursor } from "./cursor-glow";

async function xlmBalance(address) {
  try {
    const res = await fetch(`${CONFIG.horizonUrl}/accounts/${address}`);
    if (!res.ok) return null;
    const body = await res.json();
    return body.balances.find((b) => b.asset_type === "native")?.balance ?? null;
  } catch {
    return null;
  }
}

export default function Claim() {
  const card = useRef(null);
  const [address, setAddress] = useState(null);
  const [held, setHeld] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function onConnect() {
    setError(null);
    setBusy(true);
    try {
      const who = await connect();
      setAddress(who);
      setStatus("Checking what is held for you…");
      setHeld(
        await heldAmount({
          rpcUrl: CONFIG.rpcUrl,
          holdId: CONFIG.holdId,
          recipient: who,
          networkPassphrase: CONFIG.networkPassphrase,
        })
      );
      setStatus(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function onClaim() {
    setError(null);
    setBusy(true);
    try {
      const xlmBefore = await xlmBalance(address);

      setStatus("Preparing the transaction…");
      const { xdr } = await buildClaimTransaction({
        rpcUrl: CONFIG.rpcUrl,
        holdId: CONFIG.holdId,
        recipient: address,
        networkPassphrase: CONFIG.networkPassphrase,
      });

      setStatus("Waiting for you to sign in Varial…");
      const signedXdr = await sign(xdr, {
        networkPassphrase: CONFIG.networkPassphrase,
        networkName: CONFIG.network,
        address,
      });

      setStatus("Asking the sponsor to pay the fee and submit…");
      const res = await fetch("/api/sponsor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ signedXdr }),
      });
      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          `${body.error ?? "The sponsor could not be reached"}. Your signature was not used and ` +
            "nothing was submitted; your funds are untouched."
        );
      }

      setStatus(null);
      setResult({ ...body, xlmBefore, xlmAfter: await xlmBalance(address) });
      setHeld(0n);
    } catch (e) {
      setStatus(null);
      setError(explainClaimError(e.message));
    } finally {
      setBusy(false);
    }
  }

  const btn =
    "inline-flex h-11 items-center rounded-lg border-[1.5px] border-(--p2-btn) bg-(--p2-btn) px-5 text-base font-bold tracking-[-0.64px] text-(--p2-on-btn) transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] hover:border-(--p2-btn-hover) hover:bg-(--p2-btn-hover) disabled:opacity-50";

  return (
    <section className="relative pt-[114px]">
      <style>{`
        @keyframes p2c-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-24px); } }
        @media (prefers-reduced-motion: no-preference) { .p2c-float { animation: p2c-float 6s ease-in-out infinite; } }
      `}</style>
      <div className="mx-auto grid min-h-[calc(100svh-114px)] max-w-[1150px] items-center gap-6 px-5 pt-8 pb-24 lg:grid-cols-[minmax(0,680px)_1fr] lg:gap-6">
        <div>
          {/* On phones the bowl sits small just right of the heading; from lg it has its own column. */}
          <div className="flex items-center lg:block">
            <img src="/images/3d/cradle.webp" alt="" className="p2c-float order-last ml-[min(70px,calc(100vw-312px))] w-[72px] shrink-0 sm:ml-[86px] sm:w-[96px] lg:hidden" />
            {/* A wrapped line fills its box, so below lg the heading breaks by hand and the box
                fits its longest line: the bowl then sits right against the text. The text never
                shrinks; on a narrow phone the gap does instead (312 = 40 padding + 200 text + 72 bowl). */}
            <div className="w-fit shrink-0">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="inline-block h-3.5 w-px rounded-full bg-blue-600" />
                <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-(--p2-muted)">Claim</span>
              </div>
              <h1 className="mt-3 text-4xl leading-[1.1] font-semibold tracking-[-1.5px] text-balance text-(--p2-ink) sm:mt-4 sm:text-6xl">
                Claim what is <br className="lg:hidden" />
                held for you
              </h1>
            </div>
          </div>
          <p className="mt-4 text-lg leading-relaxed text-(--p2-muted)">
            When USDC arrives for someone who cannot yet receive it, Skyhook holds it rather than
            letting the transfer fail. This is where you collect it. The claim fee is paid for you.
            You still need a USDC trustline, and Stellar locks a small XLM reserve for that.
          </p>

          <div
            ref={card}
            onMouseMove={(e) => trackCursor(card.current, e)}
            className="group relative mt-8 overflow-hidden rounded-xl border border-(--p2-line) bg-(--p2-card) p-6"
          >
            <dl className="relative grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
              <dt className="text-sm text-(--p2-muted)">Your address</dt>
              <dd className="break-all font-mono text-sm text-(--p2-ink)">{address ?? "Not connected"}</dd>
              <dt className="text-sm text-(--p2-muted)">Held for you</dt>
              <dd className="text-2xl font-semibold tracking-tight text-(--p2-ink)">
                {!address ? "-" : held === null ? "…" : `${formatUsdc(held)} USDC`}
              </dd>
            </dl>

            {held === 0n && !result && (
              <p className="relative mt-4 text-sm text-(--p2-muted)">
                Nothing is waiting for this address. That is the ordinary case: funds only appear
                here when a transfer arrived while you could not receive it.
              </p>
            )}

            {!address && (
              <button onClick={onConnect} disabled={busy} className={`relative mt-6 ${btn}`}>
                {busy ? "Connecting…" : "Connect Varial"}
              </button>
            )}

            {held > 0n && (
              <button onClick={onClaim} disabled={busy} className={`relative mt-6 ${btn}`}>
                {busy ? "Working…" : `Claim ${formatUsdc(held)} USDC`}
              </button>
            )}

            {status && (
              <p className="relative mt-5 flex items-center gap-2 text-sm text-(--p2-muted)">
                <span className="size-2 animate-pulse rounded-full bg-blue-600" />
                {status}
              </p>
            )}
            <CursorGlow />
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-500/30 dark:bg-red-500/10">
              <p className="font-medium text-red-700 dark:text-red-300">{error}</p>
              {/not installed/i.test(error) && (
                <p className="mt-3">
                  <a href={INSTALL_URL} target="_blank" rel="noreferrer" className="text-(--p2-accent) underline">
                    Install Varial ↗
                  </a>
                </p>
              )}
              {/trustline/i.test(error) && (
                <p className="mt-3 text-sm text-(--p2-muted)">
                  A Stellar account has to opt in to each asset it holds. Add USDC in Varial, then
                  claim again. The held balance stays exactly where it is until you do.
                </p>
              )}
            </div>
          )}

          {result && (
            <div className="mt-4 rounded-xl border border-blue-600/20 bg-blue-600/[0.04] p-5">
              <h2 className="text-lg font-semibold text-(--p2-accent)">Claimed</h2>
              <dl className="mt-4 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
                <dt className="text-sm text-(--p2-muted)">Transaction</dt>
                <dd>
                  <a
                    href={CONFIG.explorer(result.hash)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-sm text-(--p2-accent) underline decoration-(--p2-accent)/30 underline-offset-2"
                  >
                    {result.hash.slice(0, 16)}… ↗
                  </a>
                </dd>
                <dt className="text-sm text-(--p2-muted)">Fee paid by</dt>
                <dd className="font-mono text-sm">{result.feeAccount?.slice(0, 8)}… (the sponsor)</dd>
                <dt className="text-sm text-(--p2-muted)">Your XLM</dt>
                <dd>
                  {result.xlmBefore === result.xlmAfter ? (
                    <>
                      <strong>unchanged</strong> at {result.xlmAfter}
                    </>
                  ) : (
                    <>
                      {result.xlmBefore} → {result.xlmAfter}
                    </>
                  )}
                </dd>
              </dl>
              <p className="mt-4 text-sm text-(--p2-muted)">
                You authorized the transfer; someone else paid for it. The sponsor could not have
                altered where the money went, because changing a single byte would have invalidated
                your signature.
              </p>
            </div>
          )}
        </div>

        <img
          src="/images/3d/cradle.webp"
          alt=""
          className="p2c-float hidden w-full lg:ml-24 lg:block lg:max-w-[280px]"
        />
      </div>
    </section>
  );
}
