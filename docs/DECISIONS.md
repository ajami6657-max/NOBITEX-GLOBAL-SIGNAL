# Architecture Decisions

## D-001 — Global-only scope
The application targets only the Global section of Nobitex. Domestic spot/margin markets are out of scope.

## D-002 — Public data only
No private account connection, private API key, wallet access, or order placement.

## D-003 — No guessed endpoints
The legacy `/market/global-stats` endpoint is not accepted as the Global trading feed. The documented legacy `global` field is deprecated. Actual Global endpoints/channels must be verified before implementation.

## D-004 — Fail closed on unknown data
Unknown or stale market data suppresses signals instead of generating guesses.

## D-005 — Android-first, GitHub-based delivery
The intended client is Android-first, with build and validation performed in GitHub Actions. No local PC or Termux workflow is required.
