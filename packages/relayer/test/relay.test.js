import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reportRawHexParse } from "../src/relay.js";

// Circle's API response for a real Testnet burn (Arc to Hold, 2026-12-19). Shared with the SDK's
// tests rather than copied, so there is one real message to keep, not two.
const fixture = JSON.parse(
  readFileSync(new URL("../../sdk/test/fixtures/arc-hold-burn.json", import.meta.url), "utf8")
);

function collect(message) {
  const lines = [];
  const parsed = reportRawHexParse(message, (line) => lines.push(line));
  return { lines, parsed };
}

test("recovers the three address fields Circle's API returns as null", () => {
  const { lines, parsed } = collect(fixture);

  assert.ok(lines.includes("Circle's API returned 3 address field(s) as null; read from raw hex:"));
  assert.ok(lines.includes(`  recipient: ${parsed.recipient}`));
  assert.ok(lines.includes(`  destinationCaller: ${parsed.destinationCaller}`));
  assert.ok(lines.includes(`  mintRecipient: ${parsed.body.mintRecipient}`));
  // The mint always goes to CctpForwarder.
  assert.ok(
    lines.includes("  mintRecipient as a Stellar address: CA66Q2WFBND6V4UEB7RD4SAXSVIWMD6RA4X3U32ELVFGXV5PJK4T4VSZ")
  );
});

test("reports the route, amount and the Skyhook instruction it found", () => {
  const { lines } = collect(fixture);

  assert.ok(lines.includes("route: domain 26 -> 27"));
  assert.ok(lines.includes("amount: 1000000 (source decimals)"));
  assert.ok(lines.includes("forwardRecipient: CCOMST7FEDLYJ5MXZTVKVKMK43AQP2U2AZEZRHE3XHYO6UF6LKC2654F"));
  assert.ok(lines.includes("Skyhook instruction: 63 bytes"));
});

test("says there is nothing to recover when the API returns every field", () => {
  const { parsed } = collect(fixture);
  const filledIn = structuredClone(fixture);
  filledIn.decodedMessage.recipient = parsed.recipient;
  filledIn.decodedMessage.destinationCaller = parsed.destinationCaller;
  filledIn.decodedMessage.decodedMessageBody.mintRecipient = parsed.body.mintRecipient;

  const { lines } = collect(filledIn);
  assert.ok(lines.includes("Circle's API returned every address field, nothing to recover"));
  assert.ok(!lines.some((l) => l.includes("read from raw hex")));
});
