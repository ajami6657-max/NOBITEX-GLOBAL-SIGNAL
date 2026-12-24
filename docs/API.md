# Market API Contracts

Version: 0.3.0

## Supported scopes

- `domestic`: ordinary Nobitex spot markets, including officially listed IRT and USDT pairs.
- `global`: instruments listed in the Nobitex Global trading section.

Each scope has independent providers, symbol catalogs, caches, freshness checks and signal metadata.

## Domestic market — verified public REST contracts

Official sources:
- https://apidocs.nobitex.ir/
- https://github.com/nobitex/docs-api/blob/master/source/includes/_market_data.md
- https://github.com/nobitex/docs-api/blob/master/source/includes/_websocket.md

Implemented read-only endpoints:
- `GET https://apiv2.nobitex.ir/market/stats` — public market statistics. Official documented limit: 20 requests/minute.
- `GET https://apiv2.nobitex.ir/v3/orderbook/all` — public order books for all listed markets. Official documented limit for the per-symbol endpoint is 300 requests/minute; the docs recommend a shared order-book cache and avoiding sub-second polling.
- Order-book `lastUpdate` is a Unix timestamp in milliseconds; prices and quantities are retained as strings.

The domestic adapter cross-checks the stats market keys against order-book symbols and validates the documented response shape. A feed may be marked verified while signals remain disabled until a separately tested signal engine exists. A stale book is explicitly marked stale.

The documented WebSocket patterns include `public:orderbook-{SYMBOL}`, `public:candle-{SYMBOL}-{resolution}` and `public:trades-{SYMBOL}`. They are domestic-market documentation and must not be assumed to apply to Global.

## Global market — separate verification required

- Official API documentation repository: https://github.com/nobitex/docs-api
- The documented public WebSocket server is `wss://ws.nobitex.ir/connection/websocket`.
- Domestic channels are not evidence of a Global channel.
- Legacy `POST /market/global-stats` is aggregated Binance/Kraken reference data, not a verified Global trading product feed.
- The legacy `global` field in market stats is deprecated.

Still to verify for Global: REST base path, instrument discovery, ticker/order-book/trades/candles schemas, WebSocket channels, supported instrument types, quote currencies and trading semantics.

## Signal enablement gates

For each scope independently:
1. Verify first-party data contracts.
2. Validate at least one instrument's ticker and order book.
3. Validate timestamps, units, precision and rate limits.
4. Add sanitized fixtures and parser tests.
5. Implement and test deterministic signal calculations.
6. Enable only signal modes supported by that market.

No unverified or stale data may produce actionable signals.

The Global provider status remains `GLOBAL_FEED_UNVERIFIED` until the first-party Global trading feed contract is independently validated.

Domestic provider status reason after the REST contract is verified but before a signal engine is ready: `SIGNAL_ENGINE_NOT_READY`. The unconfigured domestic feed reason is `DOMESTIC_FEED_UNVERIFIED`.


## Domestic candle history endpoint

The domestic adapter uses the documented public endpoint:
- `GET /market/udf/history?symbol=BTCIRT&resolution=15&to=<unix-seconds>&countback=250`
- Supported documented resolutions: `1, 5, 15, 30, 60, 180, 240, 360, 720, D, 2D, 3D`.
- Maximum documented response size: 500 candles.
- The API returns OHLCV arrays; the adapter validates matching array lengths and converts numeric OHLCV values to strings before further calculations.
- Candle `time` is Unix seconds. A candle is marked closed only when its start timestamp plus the selected interval is no later than the server clock.

Internal backend route:
- `GET /api/v1/domestic/candles?symbol=BTCIRT&resolution=15&to=<unix-seconds>&countback=250`
- Optional `from` can replace countback as the range start.
- This route reads public data only. It does not publish trading signals by itself.
