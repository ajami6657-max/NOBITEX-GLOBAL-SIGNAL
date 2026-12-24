# Engineering Rules

1. This project supports two distinct scopes: (a) Nobitex ordinary domestic crypto markets and (b) Nobitex Global.
2. Keep the two market scopes isolated in adapters, symbol catalogs, data caches, signal metadata, and UI filters. Never merge prices or instruments across scopes.
3. Never invent API endpoints, channel names, symbols, order types, leverage, fees, or market capabilities.
4. Public market data only. No private API token, account connection, order placement, wallet operation, or trading automation.
5. Verify each market feed independently. An unverified Global feed must not block a verified domestic feed, and vice versa.
6. Every market datum must retain marketScope, source, exchange/instrument identity, event timestamp, received timestamp, and stale status.
7. Unknown or stale data suppresses actionable signals for the affected scope.
8. Use decimal-safe string arithmetic for prices, quantities, fees, and risk calculations. Do not use binary floating point for money.
9. Signal calculations must be deterministic and testable. Do not use Date.now(), randomness, or network calls inside the signal engine.
10. Distinguish BUY/SELL spot semantics from LONG/SHORT derivatives semantics. Enable derivatives only when verified for the specific scope.
11. If stop-loss and take-profit are both touched in one candle and intrabar order is unknown, use the conservative stop-first assumption.
12. Show data freshness and confidence limitations in the UI. Never describe a delayed feed as real-time.
13. Validate with GitHub Actions. Do not claim a device build or phone test unless the owner confirms it.
14. Keep secrets out of source, issues, logs, and AI prompts.
