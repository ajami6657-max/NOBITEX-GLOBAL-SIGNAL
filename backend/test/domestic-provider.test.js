import test from "node:test";
import assert from "node:assert/strict";
import { DomesticMarketProvider } from "../src/domestic/provider.js";

test("unverified domestic feed cannot publish actionable signals", async () => {
  const provider = new DomesticMarketProvider();
  const status = await provider.getStatus();

  assert.equal(status.provider, "nobitex-domestic");
  assert.equal(status.marketScope, "domestic");
  assert.equal(status.status, "unverified");
  assert.equal(status.actionable, false);
  assert.equal(status.reason, "DOMESTIC_FEED_UNVERIFIED");
  assert.deepEqual(await provider.getBestSignals(), []);
});
