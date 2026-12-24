# Architecture Decisions

## D-001 — Two isolated market scopes
The application supports both ordinary Nobitex domestic crypto markets and the Nobitex Global trading section. Each has its own provider, instrument catalog, cache, data-quality state and UI filter. Their data must never be mixed.

## D-002 — Public data only
No private account connection, private API key, wallet access, or order placement.

## D-003 — No guessed endpoints
Use documented domestic endpoints only for domestic markets. The legacy `/market/global-stats` endpoint is not accepted as the Global trading feed. The legacy `global` market-stats field is deprecated. Actual Global endpoints/channels must be verified before implementation.

## D-004 — Fail closed per scope
Unknown or stale data suppresses signals only for the affected market scope. A verified domestic provider may operate while Global remains unverified, and vice versa.

## D-005 — Android-first, GitHub-based delivery
The intended client is Android-first, with build and validation performed in GitHub Actions. No local PC or Termux workflow is required.
