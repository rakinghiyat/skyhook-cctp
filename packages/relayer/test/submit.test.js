import test from "node:test";
import assert from "node:assert/strict";
import { isRefundableFeeShortfall } from "../src/submit.js";

// Result XDRs from Horizon for two real Testnet executes of the same burn, 2026-12-31.
// The first ran short of rent and failed; the rerun 30 seconds later succeeded.
const SHORT_OF_RENT = "AAAAAAAAUgP/////AAAAAQAAAAAAAAAY////+wAAAAA="; // de6f02ad…3026
const SUCCEEDED =
  "AAAAAAABKx0AAAAAAAAAAQAAAAAAAAAYAAAAAE0dvmQEyB+TJU2SmcF2trV6xB9S27fquBAFaCXupJ4CAAAAAA=="; // ca18b869…d95c

test("recognises a transaction that ran short of refundable fee", () => {
  assert.equal(isRefundableFeeShortfall(SHORT_OF_RENT), true);
});

test("does not treat a success as a shortfall", () => {
  assert.equal(isRefundableFeeShortfall(SUCCEEDED), false);
});

test("does not retry on a result it cannot read", () => {
  assert.equal(isRefundableFeeShortfall(undefined), false);
  assert.equal(isRefundableFeeShortfall("not xdr"), false);
});
