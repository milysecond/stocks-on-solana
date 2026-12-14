# Changelog

Dates are real commit dates (Melbourne, UTC+11). Nothing here is backdated; see `git log`.

## 2026-12-15
- The live token list no longer drops to the static fallback (about 547 tokens) when Jupiter's stocks feed rate-limits the site (HTTP 429). Each feed page is retried up to 3 times on 429, 5xx or network errors, with jittered backoff that honours `Retry-After` (capped at 3s, 8s retry budget per crawl), and pages are fetched 4 at a time instead of 6. The last good full crawl is kept in the Cloudflare Cache API; if a crawl fails, the site serves that copy, and if only some pages fail it fills the gaps from that copy. The static list is now only used when no good crawl has been cached yet. Token list, screener, prices and token ages all share this crawl.
- Faster responses when Jupiter rate-limits: `Retry-After` is honoured for at most 1s (was 3s), and pages after the first are not retried when the last good crawl can fill the gap (the first page still gets 3 attempts, and later pages still retry when no last good copy exists). A worker that has no recent crawl of its own reuses a full crawl saved by another worker in the same data centre within the last 25s, so cache-busted requests don't each start a new ~44-page crawl.

## 2026-12-14
- Added 17 Backpack Securities (Sunrise) stocks that tokens.xyz newly lists and that Jupiter's stocks feed does not carry yet: MO, BX, LNG, DDOG, FTNT, GILD, HLT, IBKR, MPWR, MS, NU, NXPI, OKTA, SNPS, TJX, VLO, ZM. Each mint was checked on-chain (Token-2022 metadata "<Company> - Backpack Securities", metadata.backpack.exchange URI), on Backpack's tokenized-securities list and in the Sunrise app. They are merged into the screener, token pages, sitemap and compare pages as Sunrise, and get Sunrise and Backpack links. Jupiter has no price for them yet, so prices show as unavailable until the feed picks them up.
- The 18th tokens.xyz addition, LUV (Southwest Airlines), was already on the site as Sunrise.
- Links to the Backpack Securities MO and DDOG carry `?mint=`, because `/token/mo` and `/token/ddog` open the Securitize tokens with the same symbol.
- The 17 new stocks are also in the static fallback list (`ALL_TOKENS`, appended last), so their pages keep working when Jupiter's feed fails and the site falls back to the static list.
- Added LUV (Southwest Airlines, Sunrise) and LUVx (xStocks) to the static fallback list, so `/token/luv` and `/token/luvx` stay up when the live list falls back to about 545 tokens.
- Reran `scripts/refresh-tokensxyz.mjs`: 682 screener mints now have an "Open on tokens.xyz" link, including all 18.

## 2026-12-09
- Token pages: "Open on tokens.xyz" (https://tokens.xyz/<mint>) for the mints that have a page there. tokens.xyz answers 200 for unknown mints, so the list in `src/lib/tokensxyz-mints.ts` is built by checking page titles for "Token Not Found"; refresh it with `node scripts/refresh-tokensxyz.mjs`.
- Backpack links fixed: the old `/trade/<SYMBOL>_USDC` URLs showed "Market Not Found" for most tickers. Links now go to `https://backpack.exchange/stocks/<TICKER>` for every mint on Backpack's tokenized-securities list (`src/lib/backpack-stocks.ts`, refresh with `node scripts/refresh-backpack-stocks.mjs`), matched by mint. The 9-ticker allowlist is gone.
- "Swap on 1inch" for Ondo tokens on Solana: `https://1inch.com/swap?src=501:<USDC>&dst=501:<mint>`, confirmed in a browser to open USDC → AAPLon.

## 2026-12-08
- Weekend and holiday premium tracker on `/premium`: session labels (Regular, Pre-market, After hours, Overnight, Weekend, Holiday) from a small NYSE/Nasdaq holiday and early-close list for late 2026–2027, plus the existing LSE calendar. Token price and share reference come from the Jupiter stocks feed, so the page is no longer empty when CoinGecko is rate-limited. CoinGecko columns and attribution stay.

## 2026-12-07
- SEO: unique titles and descriptions on token and compare pages (e.g. "AAPLx price: Apple tokenized stock on Solana"), stable canonical URLs without `?mint=`, BreadcrumbList / FAQPage JSON-LD, a server-rendered intro on token pages, homepage and footer links to `/compare`, and a sitemap that lists every token and compare URL with lastmod.
- "View on PreStocks" buttons on every official PreStocks token page (and compare-page rows), linking to the verified product page on prestocks.com. Conversion warning banners when PreStocks itself marks the underlying as Post-IPO or acquired (SpaceX, Anthropic, xAI), with the official source link and the date checked. No warning if the status is unconfirmed.

## 2026-12-06
- Kraken and Bybit trade buttons on xStocks token pages (and compare-page rows) for markets officially listed on each exchange. No affiliate codes. URL helpers can take a ref later.

## 2026-12-05
- Cross-issuer compare pages at `/compare/<ticker>` (and an index at `/compare`): every tokenized version of the same stock across xStocks, Ondo, Sunrise, Securitize, PreStocks, Tessera and Superstate, with price, premium vs the share, liquidity, holders, issuer/custody and trade links. Shift leveraged wrappers appear in a separate section. Token pages link through when two or more versions exist.

## 2026-12-04
- Shift, Tessera and Superstate issuer filters on the home screener, plus issuer badges on rows, cards, the token popup and token pages. Shift leveraged wrappers (2x/3x and inverse series tokens) show a Leveraged note. Only officially verified mints are tagged.

## 2026-12-03
- Token-page custody field for xStocks and Ondo: shares held by Alpaca Securities (FINRA broker-dealer), with a short note on Alpaca's Dec 2026 FINRA approval to custody, clear and trade tokenized stocks. Other issuers are left blank rather than guessed. Also shown on the home token popup.
- Jupiter Perps buttons on token pages and the home screener for live stock perps markets (SPCX, ANT, SNDK, SKHYNIX) (PR #79).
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
