# Stocks on Solana

Real-time screener for tokenized stocks on Solana.

[stocksonsolana.com](https://stocksonsolana.com) · [@stocksonsolana](https://x.com/stocksonsolana)

## What it does

The live board is whatever Jupiter's stocks feed returns, plus the verified xStocks UK list in `src/lib/xstocks-uk.ts` and official Securitize Stocks in `src/lib/securitize.ts` (those names are not in Jupiter's stocks datapi). On 16 Nov 2026 the Jupiter feed was **2,114** tokenized stocks: **1,519 xStocks** (100 of them LSE listings), Ondo, PreStocks, Sunrise, and a handful of other issuers. **53** official Securitize Stocks on Solana are merged from Securitize's public feed.

For each name you get the on-chain USD price, 24h change, liquidity, and the discount or premium versus the underlying quote. LSE names show that quote in pounds. The percent is still on-chain USD versus the USD equivalent of the London print, so it is not a GBP-versus-USD gap. The status bar clocks **NYSE** and **LSE** separately. `/markets` lists regular hours for major world exchanges and which of them already have tokenized names on Solana.

Issuers on the board: **xStocks**, **Ondo**, **PreStocks**, **Sunrise** (Backpack Securities), **Securitize**, and anything else Jupiter tags (Shift, Tessera, Superstate).

## Features

- Live screener from Jupiter's stocks datapi, refreshed about every 30 seconds
- 100 LSE-listed xStocks (GBP reference, London session, Solana mints)
- 53 official Securitize Stocks on Solana (security entitlements, KYC; official venue stocks.securitize.io)
- Discount / premium versus the underlying quote
- Token icons (local, issuer CDN, then a letter fallback)
- `/token/[ticker]` pages with a CoinGecko chart (GeckoTerminal pool, then TradingView fallback), mint, and JSON-LD. Short `/TICKER` URLs 301 there
- NYSE and LSE regular-session clocks
- SOL price in the status bar
- Starred names in localStorage
- Magic-link sign-in (HMAC session cookie, 30 days) and Resend mail
- `/markets` — curated hours for 25+ major cash-equity exchanges (Open/Closed badges, coverage from the token list), plus country and exchange pages
- `/exchanges`, `/partners`, `/brand`, `/press`, `/privacy`, `/terms`
- Sitemap at `/sitemap.xml` and `robots.txt`
- Google Analytics `G-79CB6BK271`

## Stack

- Next.js 16 and React 19, TypeScript
- Tailwind CSS 4 plus the app's own CSS
- Space Grotesk for UI, JetBrains Mono for figures
- Jupiter datapi for stock marks. Jupiter Price API v3 for the SOL price
- Resend (`noreply@stocksonsolana.com`)
- Web Crypto for magic links and sessions
- Cloudflare Pages project `stocks-on-solana`

## Production

- Canonical host: https://stocksonsolana.com
- `www.stocksonsolana.com` 301s to the apex
- `stocks-on-solana.pages.dev` is the same Pages project and sends `noindex`
- `stocks-on-solana.vercel.app` is a dead deployment. This app is not hosted on Vercel

The old GitHub Actions workflow that deployed to Cloudflare Pages has been removed. It was failing on a Cloudflare billing lock and is no longer used. Production updates are manual `wrangler pages deploy` uploads of this same project.

## Development

```bash
npm install
npm run dev
```

There is no `.env.example`. Create `.env.local` if you need auth or mail:

```
RESEND_API_KEY=
RESEND_FROM=Stocks on Solana <noreply@stocksonsolana.com>
RESEND_SEGMENT_ID=
RESEND_TPL_MAGIC_LINK=
RESEND_TPL_WELCOME=
JWT_SECRET=
NEXT_PUBLIC_URL=https://stocksonsolana.com
```

The screener itself reads public Jupiter endpoints and does not need those keys. `JWT_SECRET` should be set in production. The Jupiter referral id is hardcoded in `src/lib/tokens.ts`.

## Deploy

Manual upload to the Cloudflare Pages project `stocks-on-solana`:

```bash
npm ci
npm run build
npx @cloudflare/next-on-pages
npx wrangler pages deploy .vercel/output/static --project-name=stocks-on-solana --branch=main
```

`npx @cloudflare/next-on-pages` runs the Vercel build adapter. That directory name is the adapter output. The site is still uploaded to Cloudflare Pages, not deployed to Vercel.

## CoinGecko Long Tail hackathon (Trading track)

Work built from 1 Dec 2026 onward is listed in [CHANGELOG.md](CHANGELOG.md); `git log` carries the real commit dates. The screener and token pages existed before; the CoinGecko data layer and the premium tracker are the new engine.

### How CoinGecko API is used
- Server-side proxy under `src/app/api/cg/*` (edge runtime, Cloudflare Cache API, 300s for prices and 3600s for RWAs):
  - `/api/cg/rwa?asset_type=stock` -> `rwas/markets`; `/api/cg/rwa/[id]` -> `rwas/{id}?tokens=true&tokenized_market_data=true`
  - `/api/cg/token-price?mints=` -> `simple/token_price/solana` (price, market cap, 24h volume, 24h change, last updated)
  - `/api/cg/markets?category=` -> `coins/markets` for `xstocks-ecosystem`, `ondo-tokenized-assets`, `securitize-ecosystem`
- `/premium` and `/api/premium` use the category markets endpoint as the token price in the premium calculation.
- The token page CoinGecko panel shows price, volume, market cap, last updated and the premium. Every CoinGecko-backed view carries "Data by Coingecko API" with a link to coingecko.com/en/api.
- The key is read from Cloudflare env at runtime (`COINGECKO_API_KEY`, `COINGECKO_API_TIER=demo|pro`) and never reaches the browser. With no key it falls back to keyless public calls (about 5 calls/min, 1 address per call), so everything is cached and a stale copy is served on 429.

### How Solana is used
- Every token is an SPL token mint on Solana mainnet (xStocks, Ondo, Securitize and others); mints are the lookup key for CoinGecko `token_price/solana` and for Jupiter prices.
- Jupiter provides on-chain prices; Kamino Lend reserves are read for collateral data; Helius RPC (server-side) resolves token metadata.

### Premium tracker
premium % = (token price / share reference - 1) x 100, shown for the CoinGecko price and the Jupiter price. Reference price: Jupiter's underlying share price. Pyth's equity feed ids (`src/lib/pyth-equity-feeds.ts`, `npm run gen:pyth`) are used for market-session labels; Pyth Hermes price endpoints now return 401 without auth, and the on-chain push-oracle accounts are stale, so a Pyth price reference is (planned). Tokens with no CoinGecko price or no reference are skipped and counted, never estimated.

### Setup
```bash
git clone https://github.com/milysecond/stocks-on-solana && cd stocks-on-solana
npm ci
cp .env.example .env.local   # names only in the example; fill your own values
npm run dev
```
Production secrets: `wrangler pages secret put COINGECKO_API_KEY --project-name=stocks-on-solana` (also `COINGECKO_API_TIER`, `HELIUS_API_KEY`, `JUPITER_API_KEY`, `JWT_SECRET`).

Still (planned): history of premiums, threshold alerts, weekend view, 2-4 screenshots, demo video.

## Architecture

- API routes and token pages use the Edge runtime. Sessions are HMAC-SHA256 JWTs in an HttpOnly cookie (30 days). Magic links expire in 15 minutes. No database
- Stars stay in localStorage
- UK xStocks are merged into the Jupiter crawl from `src/lib/xstocks-uk.ts`. Issuer quotes for those names are USD equivalents of the LSE print. Pounds shown in the UI are that USD figure divided by a GBPUSD rate from Frankfurter
- `www` redirects to the apex in `src/middleware.ts`. `*.pages.dev` is `noindex`

## License

MIT
