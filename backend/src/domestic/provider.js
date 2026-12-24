/**
 * Public REST adapter for ordinary Nobitex spot markets.
 * Contracts: GET /market/stats and GET /v3/orderbook/all.
 * Signal generation remains disabled until its own engine is implemented.
 */
const API_BASE = "https://apiv2.nobitex.ir";
const STALE_AFTER_MS = 30_000;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validBook(book) {
  return isRecord(book)
    && Number.isFinite(book.lastUpdate)
    && Array.isArray(book.asks)
    && Array.isArray(book.bids)
    && book.asks.every(level => Array.isArray(level) && level.length >= 2
      && typeof level[0] === "string" && typeof level[1] === "string")
    && book.bids.every(level => Array.isArray(level) && level.length >= 2
      && typeof level[0] === "string" && typeof level[1] === "string");
}

export class DomesticMarketProvider {
  constructor({ fetchImpl = globalThis.fetch, now = () => Date.now() } = {}) {
    this.fetchImpl = fetchImpl;
    this.now = now;
  }

  async getStatus() {
    if (typeof this.fetchImpl !== "function") {
      return this.unavailable("FETCH_UNAVAILABLE");
    }

    try {
      const [statsResponse, booksResponse] = await Promise.all([
        this.fetchImpl(`${API_BASE}/market/stats`, { signal: AbortSignal.timeout(8_000) }),
        this.fetchImpl(`${API_BASE}/v3/orderbook/all`, { signal: AbortSignal.timeout(8_000) })
      ]);

      if (!statsResponse.ok || !booksResponse.ok) {
        return this.unavailable("UPSTREAM_HTTP_ERROR");
      }

      const [statsPayload, booksPayload] = await Promise.all([
        statsResponse.json(),
        booksResponse.json()
      ]);

      if (statsPayload?.status !== "ok" || !isRecord(statsPayload.stats)
          || booksPayload?.status !== "ok") {
        return this.unavailable("UPSTREAM_SCHEMA_INVALID");
      }

      const receivedAt = this.now();
      const instruments = [];

      for (const [marketKey, stats] of Object.entries(statsPayload.stats)) {
        if (!isRecord(stats)) continue;
        const symbol = marketKey.replace(/-/g, "").toUpperCase().replace(/RLS$/, "IRT");
        const book = booksPayload[symbol];
        if (!/^[A-Z0-9]+$/.test(symbol) || !validBook(book)) continue;

        const ageMs = receivedAt - book.lastUpdate;
        instruments.push({
          symbol,
          marketScope: "domestic",
          source: "nobitex-public-rest",
          lastUpdate: book.lastUpdate,
          receivedAt,
          stale: ageMs < 0 || ageMs > STALE_AFTER_MS,
          lastTradePrice: typeof book.lastTradePrice === "string" ? book.lastTradePrice : null,
          bestBuy: typeof stats.bestBuy === "string" ? stats.bestBuy : null,
          bestSell: typeof stats.bestSell === "string" ? stats.bestSell : null,
          volumeSrc: typeof stats.volumeSrc === "string" ? stats.volumeSrc : null,
          volumeDst: typeof stats.volumeDst === "string" ? stats.volumeDst : null
        });
      }

      if (instruments.length === 0) {
        return this.unavailable("NO_MATCHING_MARKET_DATA");
      }

      const freshCount = instruments.filter(item => !item.stale).length;
      return {
        provider: "nobitex-domestic",
        marketScope: "domestic",
        status: "verified",
        actionable: false,
        reason: "SIGNAL_ENGINE_NOT_READY",
        instruments,
        instrumentCount: instruments.length,
        freshInstrumentCount: freshCount,
        stale: freshCount === 0,
        lastUpdate: Math.max(...instruments.map(item => item.lastUpdate))
      };
    } catch (error) {
      return this.unavailable(error?.name === "TimeoutError" ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE");
    }
  }


  async getCandles({ symbol, resolution, to, from, countback = 250 } = {}) {
    const intervals = {
      "1": 60, "5": 300, "15": 900, "30": 1800,
      "60": 3600, "180": 10800, "240": 14400,
      "360": 21600, "720": 43200, D: 86400,
      "2D": 172800, "3D": 259200
    };
    const normalizedSymbol = typeof symbol === "string" ? symbol.toUpperCase() : "";
    const normalizedResolution = String(resolution ?? "");
    if (!/^[A-Z0-9]{5,20}$/.test(normalizedSymbol)
        || !Object.hasOwn(intervals, normalizedResolution)
        || !Number.isSafeInteger(to) || to <= 0
        || (from !== undefined && (!Number.isSafeInteger(from) || from <= 0 || from >= to))
        || !Number.isSafeInteger(countback) || countback < 1 || countback > 500) {
      return { status: "invalid_request", marketScope: "domestic", candles: [] };
    }
    const params = new URLSearchParams({
      symbol: normalizedSymbol,
      resolution: normalizedResolution,
      to: String(to),
      countback: String(countback)
    });
    if (from !== undefined) params.set("from", String(from));

    try {
      const response = await this.fetchImpl(
        `${API_BASE}/market/udf/history?${params.toString()}`,
        { signal: AbortSignal.timeout(8_000) }
      );
      if (!response.ok) return { status: "unavailable", reason: "UPSTREAM_HTTP_ERROR", marketScope: "domestic", candles: [] };
      const payload = await response.json();
      if (payload?.s === "no_data") {
        return { status: "no_data", marketScope: "domestic", symbol: normalizedSymbol, resolution: normalizedResolution, candles: [] };
      }
      const keys = ["t", "o", "h", "l", "c", "v"];
      if (payload?.s !== "ok" || keys.some(key => !Array.isArray(payload[key]))
          || keys.some(key => payload[key].length !== payload.t.length)
          || payload.t.length === 0
          || payload.t.some(value => !Number.isSafeInteger(value) || value <= 0)
          || keys.slice(1).some(key => payload[key].some(value => !Number.isFinite(value)))) {
        return { status: "unavailable", reason: "UPSTREAM_SCHEMA_INVALID", marketScope: "domestic", candles: [] };
      }
      const nowSeconds = Math.floor(this.now() / 1000);
      const intervalSeconds = intervals[normalizedResolution];
      const candles = payload.t.map((time, index) => ({
        time,
        open: String(payload.o[index]),
        high: String(payload.h[index]),
        low: String(payload.l[index]),
        close: String(payload.c[index]),
        volume: String(payload.v[index]),
        isClosed: time + intervalSeconds <= nowSeconds
      }));
      return {
        status: "ok",
        marketScope: "domestic",
        source: "nobitex-public-rest",
        symbol: normalizedSymbol,
        resolution: normalizedResolution,
        candles
      };
    } catch (error) {
      return {
        status: "unavailable",
        marketScope: "domestic",
        reason: error?.name === "TimeoutError" ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE",
        candles: []
      };
    }
  }

  async getBestSignals() {
    return [];
  }

  unavailable(reason) {
    return {
      provider: "nobitex-domestic",
      marketScope: "domestic",
      status: "unavailable",
      actionable: false,
      reason,
      instruments: [],
      instrumentCount: 0,
      freshInstrumentCount: 0,
      stale: true,
      lastUpdate: null
    };
  }
}
