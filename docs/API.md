# Market API Contracts

Version: 0.2.0 (verification stage)

## Supported scopes

The application covers two separate market scopes:
- `domestic`: ordinary Nobitex crypto markets, such as officially supported IRT and USDT spot pairs.
- `global`: instruments listed in the Nobitex Global trading section.

They must have separate providers, symbol catalogs, caches, freshness status and signal metadata. A verified feed in one scope may operate even while the other scope remains unverified.

## Domestic market — official documentation

- Official API documentation: https://apidocs.nobitex.ir/
- Official documentation repository: https://github.com/nobitex/docs-api
- Public WebSocket documentation: https://github.com/nobitex/docs-api/blob/master/source/includes/_websocket.md
- Market-data documentation: https://github.com/nobitex/docs-api/blob/master/source/includes/_market_data.md

The documented domestic endpoints/channels may be implemented only according to the current official schemas, rate limits and symbol rules. Confirm endpoint methods, response fields, timestamps, precision and pagination before enabling the provider.

## Global market — separate verification required

- The official documentation repository is the starting point: https://github.com/nobitex/docs-api
- The documented public WebSocket server is `wss://ws.nobitex.ir/connection/websocket`.
- Documented domestic channels such as `public:orderbook-BTCIRT` are not evidence of a Global channel.
- Legacy `POST /market/global-stats` is described as aggregated Binance/Kraken reference data. It is not verified as the Global trading product feed.
- The legacy `global` field in market stats is deprecated.

Still to verify for Global:
- Global product's public REST base path.
- Global instrument/market discovery endpoint.
- Global order-book, trades, ticker and candle endpoints.
- Global public WebSocket channels and subscription payloads.
- Supported instrument types, quote currencies, order types, trading sessions, fees and leverage.

## Acceptance gates

For **each scope independently**:
1. Find first-party documentation or a publicly accessible official client contract.
2. Verify market discovery and at least one instrument's ticker and order-book response.
3. Verify timestamps, units, precision, pagination and rate limits.
4. Verify supported instrument types and trading semantics; do not infer.
5. Add sanitized response fixtures and parser tests.
6. Enable only the signal modes supported by that scope.

## Safety behavior

Until a scope's required data fields are verified, its provider status remains `unverified` and that scope's scanner must not publish actionable signals. Use distinct diagnostic reasons, such as `DOMESTIC_FEED_UNVERIFIED` and `GLOBAL_FEED_UNVERIFIED`.
