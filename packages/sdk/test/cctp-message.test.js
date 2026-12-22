import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCctpMessage, isFinalized, buildInstruction, toHex } from "../src/index.js";

// Circle's API response for a real Testnet burn: 1 USDC from Arc to Hold, 2026-12-19, burn
// 0xf161ca8d…8c38, executed on Stellar in d9fcce0c…f2a4. Public data, so it lives in git and
// these tests run in CI too.
const fixture = JSON.parse(readFileSync(new URL("./fixtures/arc-hold-burn.json", import.meta.url), "utf8"));
const RECIPIENT = "GAQBGO4CX33NSYXHGMVRAMPQVC427H7LQFOCTTOZNBEQOB5LC5GKX3JF";

test("recovers the addresses Circle's API returns as null", () => {
  const api = fixture.decodedMessage;
  const parsed = parseCctpMessage(fixture.message);

  // The reason this parser exists: the API really returns these as null.
  assert.equal(api.recipient, null, "fixture should show the API nulling recipient");
  assert.equal(api.destinationCaller, null);
  assert.equal(api.decodedMessageBody.mintRecipient, null);

  // And the raw hex does have them.
  assert.match(parsed.recipient, /^0x[0-9a-f]{64}$/);
  assert.match(parsed.destinationCaller, /^0x[0-9a-f]{64}$/);
  assert.match(parsed.body.mintRecipient, /^0x[0-9a-f]{64}$/);

  // mintRecipient is always CctpForwarder for Stellar, so it must be a valid C-address.
  assert.match(parsed.body.mintRecipientStrkey, /^C[A-Z0-9]{55}$/);
});

test("agrees with Circle's own decoding of the fields it does return", () => {
  const api = fixture.decodedMessage;
  const parsed = parseCctpMessage(fixture.message);

  assert.equal(parsed.sourceDomain, Number(api.sourceDomain));
  assert.equal(parsed.destinationDomain, Number(api.destinationDomain));
  assert.equal(parsed.nonce, api.nonce);
  assert.equal(parsed.minFinalityThreshold, Number(api.minFinalityThreshold));
  assert.equal(parsed.finalityThresholdExecuted, Number(api.finalityThresholdExecuted));
  assert.equal(parsed.body.amount, BigInt(api.decodedMessageBody.amount));
  assert.equal(parsed.body.maxFee, BigInt(api.decodedMessageBody.maxFee));
  assert.equal(parsed.body.hookData, api.decodedMessageBody.hookData);
});

test("reads the Skyhook instruction out of the hook data", () => {
  const parsed = parseCctpMessage(fixture.message);

  assert.ok(parsed.hook, "hook frame should parse");
  assert.match(parsed.hook.forwardRecipient, /^C[A-Z0-9]{55}$/);
  assert.equal(parsed.hook.version, 0);
  // The exact bytes the SDK builds for a Hold to this recipient.
  assert.equal(parsed.hook.instruction, toHex(buildInstruction(RECIPIENT, 2)));
});

test("recognises a finalized message", () => {
  const parsed = parseCctpMessage(fixture.message);
  assert.equal(isFinalized(parsed), parsed.finalityThresholdExecuted >= 2000);
});

test("refuses a message shorter than the CCTP frame", () => {
  assert.throws(() => parseCctpMessage("0x" + "00".repeat(100)), /shorter than/);
});
