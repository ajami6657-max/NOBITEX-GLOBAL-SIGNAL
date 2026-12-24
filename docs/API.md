# Global API Contract

Version: 0.1.0 (verification stage)

## Goal
Identify the exact public data contract for the **Global trading section inside Nobitex**, not the unrelated legacy global-price aggregation.

## Verified from official public documentation
- Official documentation repository: https://github.com/nobitex/docs-api
- Public WebSocket server documented by Nobitex: `wss://ws.nobitex.ir/connection/websocket`
- The docs describe public domestic-market channels such as `public:orderbook-BTCIRT`; this is **not evidence** of a Global channel.
- Legacy `POST /market/global-stats` is described as aggregated Binance/Kraken market reference data. It is not verified as the Global trading product feed.
- The current market-stats documentation marks the legacy `global` response field as deprecated.

## Not yet verified
- Global product's public REST base path.
- Global instrument/market discovery endpoint.
- Global order-book, trades, ticker and candle endpoints.
- Global public WebSocket channels and subscription payloads.
- Supported instrument types, quote currencies, order types, trading sessions, fees and leverage.

## Acceptance gate before enabling signals
1. Find a first-party Nobitex document or publicly accessible official client contract that explicitly identifies the Global product.
2. Verify market discovery and one instrument's ticker/order-book response.
3. Verify timestamps, units, precision, pagination and rate limits.
4. Verify whether the product supports spot, derivatives, or both. Do not infer.
5. Add sanitized response fixtures and parser tests.
6. Only then enable the corresponding signal mode.

## Safety behavior
Until all required data fields are verified, adapter status must be `unverified`; scanner must not publish BUY/SELL/LONG/SHORT signals. A visible diagnostic state such as `GLOBAL_FEED_UNVERIFIED` is expected.
