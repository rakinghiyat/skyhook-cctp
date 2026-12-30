// Types for the SDK, written by hand. The source stays plain JavaScript, so keep this file in step
// with it: every export in index.js has its declaration here.
import type { Transaction } from "@stellar/stellar-sdk";

/** A `0x`-prefixed hex string. */
export type Hex = `0x${string}`;

// hook-data.js

/** Circle's hook data frame: magic, version, `forwardRecipient`, then the optional payload. */
export function buildHookData(forwardRecipientStrkey: string, extraPayload?: Uint8Array): Uint8Array;
export function toHex(bytes: Uint8Array): Hex;

// instruction.js

/** Deposit's params: the vault address as a 56-byte strkey. Throws on any other length. */
export function depositParams(vaultStrkey: string): Uint8Array;
/** A Skyhook instruction envelope. `handlerId` is 1 for Deposit and 2 for Hold. */
export function buildInstruction(
  fallbackRecipientStrkey: string,
  handlerId: number,
  params?: Uint8Array
): Uint8Array;

// burn.js

/** Stellar's CCTP domain id, 27. */
export const STELLAR_DOMAIN: number;

export interface BurnParameterOptions {
  /** Amount in the source chain's 6-decimal USDC. */
  amount: bigint | number | string;
  /** `CctpForwarder` contract strkey on Stellar. */
  forwarder: string;
  /** Skyhook's own contract strkey. Travels inside the hook data, never in `mintRecipient`. */
  forwardRecipient: string;
  /** USDC's address on the source chain. */
  burnToken: string;
  /** From `buildInstruction`. Omit for a bare transfer. */
  instruction?: Uint8Array;
  /** Defaults to `forwarder`, the only correct value. */
  mintRecipient?: string;
  /** Defaults to `forwarder`, the only correct value. */
  destinationCaller?: string;
  maxFee?: bigint | number;
  minFinalityThreshold?: number;
  /** Defaults to Stellar. */
  destinationDomain?: number;
}

export interface BurnParameters {
  amount: bigint;
  destinationDomain: number;
  mintRecipient: Hex;
  burnToken: string;
  destinationCaller: Hex;
  maxFee: bigint;
  minFinalityThreshold: number;
  hookData: Hex;
  /** The same values in `depositForBurnWithHook` order. */
  args: [bigint, number, Hex, string, Hex, bigint, number, Hex];
}

/** Builds the burn for one Skyhook transfer, refusing addresses Circle calls unrecoverable. */
export function buildBurnParameters(options: BurnParameterOptions): BurnParameters;

// cctp-message.js

/** Where hookData begins within a CCTP v2 message. */
export const HOOK_DATA_OFFSET: number;

export interface ParsedHookData {
  version: number;
  forwardRecipient: string;
  /** Everything after `forwardRecipient`: the Skyhook instruction, or `0x` when there is none. */
  instruction: Hex;
}

export interface ParsedCctpMessage {
  version: number;
  sourceDomain: number;
  destinationDomain: number;
  nonce: Hex;
  sender: Hex;
  recipient: Hex;
  /** `null` when the bytes are not a valid contract id. */
  recipientStrkey: string | null;
  destinationCaller: Hex;
  destinationCallerStrkey: string | null;
  minFinalityThreshold: number;
  finalityThresholdExecuted: number;
  body: {
    version: number;
    burnToken: Hex;
    mintRecipient: Hex;
    mintRecipientStrkey: string | null;
    amount: bigint;
    messageSender: Hex;
    maxFee: bigint;
    feeExecuted: bigint;
    expirationBlock: bigint;
    hookData: Hex;
  };
  /** `null` when the hook data is not Circle's frame. */
  hook: ParsedHookData | null;
}

/** Parses a raw CCTP message, hex with or without `0x`. */
export function parseCctpMessage(messageHex: string): ParsedCctpMessage;
/** Reads Circle's hook frame. `null` when the bytes are not one. */
export function parseHookData(hookData: Uint8Array): ParsedHookData | null;
/** True when the message was attested at finalized level. */
export function isFinalized(parsed: ParsedCctpMessage): boolean;

// claim.js

/** How much the Hold handler keeps for `recipient`, at Stellar's 7 decimals. */
export function heldAmount(options: {
  rpcUrl: string;
  holdId: string;
  recipient: string;
  networkPassphrase?: string;
}): Promise<bigint>;

/** Builds, simulates and assembles a claim for the recipient to sign. */
export function buildClaimTransaction(options: {
  rpcUrl: string;
  holdId: string;
  recipient: string;
  networkPassphrase?: string;
  timeoutSeconds?: number;
}): Promise<{ xdr: string; fee: string }>;

/** Wraps a signed claim in a fee bump paid by the sponsor, and submits it. */
export function feeBumpAndSubmit(options: {
  rpcUrl: string;
  signedXdr: string;
  sponsorSecret: string;
  expectedHoldId?: string;
  networkPassphrase?: string;
}): Promise<{ hash: string; feeAccount: string; innerSource: string }>;

/** Throws unless `tx` is a single `claim` call on `holdId`. */
export function assertIsClaimOn(tx: Transaction, holdId: string): void;
/** Turns the common claim failures into readable messages. */
export function explainClaimError(raw: unknown): string;
