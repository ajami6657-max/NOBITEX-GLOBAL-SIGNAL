/**
 * Domestic Nobitex market adapter boundary.
 *
 * Deliberately unconfigured until current official REST/WebSocket schemas,
 * symbol rules and rate limits are verified and covered by fixtures.
 */
export class DomesticMarketProvider {
  async getStatus() {
    return {
      provider: "nobitex-domestic",
      marketScope: "domestic",
      status: "unverified",
      actionable: false,
      reason: "DOMESTIC_FEED_UNVERIFIED",
      instruments: [],
      lastUpdate: null
    };
  }

  async getBestSignals() {
    return [];
  }
}
