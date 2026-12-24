# Engineering Rules

1. This project is exclusively for Nobitex **Global**. Never mix in domestic IRT/USDT spot or margin markets unless official Global product documentation proves they are the same supported instruments.
2. Never invent API endpoints, channel names, symbols, order types, leverage, fees, or market capabilities.
3. Public market data only. No private API token, account connection, order placement, wallet operation, or trading automation.
4. Every market datum must retain source, exchange/instrument identity, event timestamp, received timestamp, and stale status.
5. If Global's public data contract is unverified, expose diagnostics only; suppress actionable signals.
6. Use decimal-safe string arithmetic for prices, quantities, fees, and risk calculations. Do not use binary floating point for money.
7. Signal calculations must be deterministic and testable. Do not use Date.now(), randomness, or network calls inside the signal engine.
8. Distinguish BUY/SELL spot semantics from LONG/SHORT derivatives semantics. Enable only modes verified to exist in Global.
9. If stop-loss and take-profit are both touched in one candle and intrabar order is unknown, use the conservative stop-first assumption.
10. Show data freshness and confidence limitations in the UI. Never describe a delayed feed as real-time.
11. Validate with GitHub Actions. Do not claim a device build or phone test unless the owner confirms it.
12. Keep secrets out of source, issues, logs, and AI prompts.
