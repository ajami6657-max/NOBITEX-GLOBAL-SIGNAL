import test from "node:test";
import assert from "node:assert/strict";
import { DomesticMarketProvider } from "../src/domestic/provider.js";

function response(payload) {
  return { ok: true, json: async () => payload };
}

test("parses documented public stats and order-book contracts without enabling signals", async () => {
  const provider = new DomesticMarketProvider({
    now: () => 1_700_000_000_000,
    fetchImpl: async url => url.endsWith("/market/stats")
      ? response({ status: "ok", stats: { "btc-rls": {
          bestBuy: "100", bestSell: "102", volumeSrc: "3", volumeDst: "300"
        } } })
      : response({ status: "ok", BTCIRT: {
          lastUpdate: 1_700_000_000_000,
          lastTradePrice: "101",
          asks: [["102", "1"]],
          bids: [["100", "2"]]
        } })
  });

  const status = await provider.getStatus();
  assert.equal(status.status, "verified");
  assert.equal(status.marketScope, "domestic");
  assert.equal(status.instrumentCount, 1);
  assert.equal(status.instruments[0].symbol, "BTCIRT");
  assert.equal(status.instruments[0].lastTradePrice, "101");
  assert.equal(status.instruments[0].stale, false);
  assert.equal(status.actionable, false);
  assert.equal(status.reason, "SIGNAL_ENGINE_NOT_READY");
  assert.deepEqual(await provider.getBestSignals(), []);
});

test("stale books are marked stale and cannot enable signals", async () => {
  const provider = new DomesticMarketProvider({
    now: () => 1_700_000_100_000,
    fetchImpl: async url => url.endsWith("/market/stats")
      ? response({ status: "ok", stats: { "btc-rls": { bestBuy: "100", bestSell: "102" } } })
      : response({ status: "ok", BTCIRT: {
          lastUpdate: 1_700_000_000_000, asks: [["102", "1"]], bids: [["100", "1"]]
        } })
  });
  const status = await provider.getStatus();
  assert.equal(status.instruments[0].stale, true);
  assert.equal(status.actionable, false);
});

test("network failure produces a safe unavailable status", async () => {
  const provider = new DomesticMarketProvider({ fetchImpl: async () => { throw new Error("offline"); } });
  const status = await provider.getStatus();
  assert.equal(status.status, "unavailable");
  assert.equal(status.actionable, false);
  assert.equal(status.reason, "UPSTREAM_UNAVAILABLE");
});
