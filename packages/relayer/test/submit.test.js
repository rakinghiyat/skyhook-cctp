import test from "node:test";
import assert from "node:assert/strict";
import { Keypair, Account, SorobanDataBuilder, rpc, xdr } from "@stellar/stellar-sdk";
import { isRefundableFeeShortfall, submitExecute } from "../src/submit.js";

// Result XDRs from Horizon for two real Testnet executes of the same burn, 2026-12-31.
// The first ran short of rent and failed; the rerun 30 seconds later succeeded.
const SHORT_OF_RENT = "AAAAAAAAUgP/////AAAAAQAAAAAAAAAY////+wAAAAA="; // de6f02ad…3026
const SUCCEEDED =
  "AAAAAAABKx0AAAAAAAAAAQAAAAAAAAAYAAAAAE0dvmQEyB+TJU2SmcF2trV6xB9S27fquBAFaCXupJ4CAAAAAA=="; // ca18b869…d95c
// Any other failure, here txBAD_SEQ (fee 100, code -5), must not be retried.
const BAD_SEQ = "AAAAAAAAAGT////7AAAAAA==";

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

// submitExecute end to end, against a fake RPC and a fake Horizon. Each entry in `outcomes` is
// what Horizon reports for one submission, in order.
function fakeNetwork(t, outcomes) {
  const sent = [];
  let sequence = 100n;
  t.mock.method(rpc.Server.prototype, "getAccount", async (id) => new Account(id, String(sequence)));
  t.mock.method(rpc.Server.prototype, "simulateTransaction", async () => ({
    id: "1",
    latestLedger: 1,
    minResourceFee: "1000",
    transactionData: new SorobanDataBuilder().build().toXDR("base64"),
    results: [{ auth: [], xdr: xdr.ScVal.scvVoid().toXDR("base64") }],
  }));
  t.mock.method(rpc.Server.prototype, "sendTransaction", async (tx) => {
    sequence++; // the network uses up the sequence number whether or not the call succeeds
    sent.push(tx.sequence);
    return { status: "PENDING", hash: `hash-${sent.length}` };
  });
  t.mock.method(globalThis, "fetch", async () => {
    const outcome = outcomes[sent.length - 1];
    return new Response(JSON.stringify(outcome), { status: 200 });
  });
  return sent;
}

function run(lines = []) {
  return submitExecute({
    rpcUrl: "https://rpc.invalid",
    horizonUrl: "https://horizon.invalid",
    secretKey: Keypair.random().secret(),
    coreId: "CCOMST7FEDLYJ5MXZTVKVKMK43AQP2U2AZEZRHE3XHYO6UF6LKC2654F",
    message: "0x00",
    attestation: "0x00",
    log: (line) => lines.push(line),
  });
}

test("returns the hash when the first submission succeeds", async (t) => {
  const sent = fakeNetwork(t, [{ successful: true, result_xdr: SUCCEEDED }]);
  assert.equal(await run(), "hash-1");
  assert.equal(sent.length, 1);
});

test("simulates again and resends when rent rose after simulation", async (t) => {
  const sent = fakeNetwork(t, [
    { successful: false, result_xdr: SHORT_OF_RENT },
    { successful: true, result_xdr: SUCCEEDED },
  ]);
  const lines = [];

  assert.equal(await run(lines), "hash-2");
  // The resend is a new transaction on the next sequence number, not the old one again.
  assert.deepEqual(sent, ["101", "102"]);
  assert.ok(lines.includes("  hash-1 failed: rent rose after simulation, simulating again"));
});

test("stops after three shortfalls instead of retrying forever", async (t) => {
  const short = { successful: false, result_xdr: SHORT_OF_RENT };
  const sent = fakeNetwork(t, [short, short, short, short]);

  await assert.rejects(run(), /transaction hash-3 failed on-chain/);
  assert.equal(sent.length, 3);
});

test("does not retry any other failure", async (t) => {
  const sent = fakeNetwork(t, [{ successful: false, result_xdr: BAD_SEQ }]);

  await assert.rejects(run(), /transaction hash-1 failed on-chain/);
  assert.equal(sent.length, 1);
});
