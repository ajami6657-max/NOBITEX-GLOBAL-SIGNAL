/**
 * Global feed adapter boundary.
 *
 * Deliberately unconfigured: the legacy /market/global-stats endpoint and
 * domestic-market WebSocket channels are not evidence of the Nobitex Global
 * trading product contract. Do not add guessed URLs or channel names here.
 */
export class GlobalMarketProvider {
  async getStatus() {
    return {
      provider: "nobitex-global",
      status: "unverified",
      actionable: false,
      reason: "GLOBAL_FEED_UNVERIFIED",
      instruments: [],
      lastUpdate: null
    };
  }

  async getBestSignals() {
    return [];
  }
}
