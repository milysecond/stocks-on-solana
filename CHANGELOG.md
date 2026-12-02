# Changelog

Dates are real commit dates (Melbourne, UTC+11). Nothing here is backdated; see `git log`.

## 2026-12-03
- CoinGecko data layer: edge proxy `/api/cg/rwa`, `/api/cg/rwa/[id]`, `/api/cg/token-price`, `/api/cg/markets`, server-side key, keyless fallback, Cache API caching.
- Premium tracker core: `/premium` page, `/api/premium`, premium on token pages, CoinGecko panel on token pages.
- Pyth equity feed id generator (`npm run gen:pyth`), used for session labels.
- Security: removed hardcoded Helius/Jupiter keys and JWT fallback (PR #74); credit strip with CoinGecko attribution (PR #76).
- /markets (PR #72, #73).
- X and LinkedIn share buttons on every public page, with corrected Open Graph tags on /premium.

## Earlier work in the window
- 2026-12-01 to 2026-12-02: Securitize issuer (PR #71), welcome popup branding (PR #70), sortable Kamino collateral table (PR #69).

## (planned)
- Premium history, alerts, weekend view, Pyth price reference, screenshots and demo video.
