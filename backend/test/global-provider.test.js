import test from "node:test";
import assert from "node:assert/strict";
import { GlobalMarketProvider } from "../src/global/provider.js";

test("unverified Global feed cannot publish actionable signals", async () => {
  const provider = new GlobalMarketProvider();
  const status = await provider.getStatus();

  assert.equal(status.provider, "nobitex-global");
  assert.equal(status.status, "unverified");
  assert.equal(status.actionable, false);
  assert.equal(status.reason, "GLOBAL_FEED_UNVERIFIED");
  assert.deepEqual(await provider.getBestSignals(), []);
});
