/**
 * Official PreStocks product pages and conversion notices.
 * Static maps only — no runtime fetches and no extra dependencies
 * (keeps the Pages worker under the 25 MiB uncompressed limit).
 *
 * Checked 7 Dec 2026 against official PreStocks sources only:
 *  - https://prestocks.com/sitemap.xml (product slugs; lastmod 2026-12-03)
 *  - https://prestocks.com/products ("No longer pre-IPO" section)
 *  - https://prestocks.com/api/prestocks (catalog + contract addresses)
 *  - Product pages https://prestocks.com/spacex and /anthropic
 *  - Official frontend schedule in
 *    https://prestocks.com/_next/static/chunks/6027-3e745d73dc27a2c0.js
 *    (module 88388: conversionDeadline / expiryDate). https://prestocks.com/xai
 *    redirects to /spacex, which also hosts the official xAI conversion FAQ.
 */
import type { StockToken } from './tokens';

export const PRESTOCKS_ORIGIN = 'https://prestocks.com';

/** Date these official maps were last checked (ISO, Melbourne calendar date). */
export const PRESTOCKS_CHECKED = '2026-12-07';

/**
 * Official product-page slugs from the sitemap, keyed by official symbol.
 * xAI has a sitemap path /xai, but the live official page redirects to /spacex
 * and the products "No longer pre-IPO" chip also points there.
 */
export const PRESTOCKS_SLUGS: Record<string, string> = {
  ANTHROPIC: 'anthropic',
  SPACEX: 'spacex',
  ANDURIL: 'anduril',
  CRUSOE: 'crusoe',
  DATABRICKS: 'databricks',
  ELEVENLABS: 'elevenlabs',
  FIGUREAI: 'figureai',
  HIGGSFIELD: 'higgsfield',
  KALSHI: 'kalshi',
  NEURALINK: 'neuralink',
  OPENAI: 'openai',
  OURA: 'oura',
  POLYMARKET: 'polymarket',
  RAMP: 'ramp',
  XAI: 'spacex',
  ZIPLINE: 'zipline',
};

/** Official mints from https://prestocks.com/api/prestocks (xAI mint from official frontend). */
export const PRESTOCKS_MINTS: Record<string, string> = {
  Pren1FvFX6J3E4kXhJuCiAD5aDmGEb7qJRncwA8Lkhw: 'ANTHROPIC',
  PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh: 'SPACEX',
  PresTj4Yc2bAR197Er7wz4UUKSfqt6FryBEdAriBoQB: 'ANDURIL',
  PrefHVWKEPEPjWTb2PtLoTuhyXXA8sfPqM4pXeCcb9v: 'CRUSOE',
  PreDc2cmtrna6MC8z6pYMoQJbbJGAuimCK3AxQ81ZpQ: 'DATABRICKS',
  Preyed6v4a4aEdqssFTHqVWmTKgrWG8Yi33KSztpJU1: 'ELEVENLABS',
  PreZad18qfPtbxNpMtMuAuX2zVpvkEU8DnJx56faCWd: 'FIGUREAI',
  Pre2ce4UVGe12icCHmg8Q1DLg2pYoQ6688ewYB1dnFZ: 'HIGGSFIELD',
  PreLWGkkeqG1s4HEfFZSy9moCrJ7btsHuUtfcCeoRua: 'KALSHI',
  PrekqLJvJ3qVdXmBGDiexvwUTF4rLFDa6HWS4HJbw9S: 'NEURALINK',
  PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF: 'OPENAI',
  Pre9atBqkocK1QngFy7Q7zvyQictEFpXdLi6bZ2qnYy: 'OURA',
  Pre8AREmFPtoJFT8mQSXQLh56cwJmM7CFDRuoGBZiUP: 'POLYMARKET',
  Pre5Ygpr1i66wM2Jgx22KSXfqG1nzbu6MidxjWkDWht: 'RAMP',
  PreC1KtJ1sBPPqaeeqL6Qb15GTLCYVvyYEwxhdfTwfx: 'XAI',
  PreZb5ymo1x6fUf3pgXQWd3oBNWYDwmTa6PJ17dQqng: 'ZIPLINE',
};

export type PreStocksConversionStatus = 'Post-IPO' | 'Acquired';

export type PreStocksConversionWarning = {
  symbol: string;
  status: PreStocksConversionStatus;
  /** Official conversion deadline, UTC calendar date, if PreStocks published one. */
  deadline: string | null;
  /** True when PreStocks labels the deadline as estimated (may be earlier). */
  deadlineEstimated: boolean;
  /** Short notice using only official wording. */
  summary: string;
  /** One-line note for compare rows. */
  short: string;
  sourceHref: string;
  sourceLabel: string;
  checked: typeof PRESTOCKS_CHECKED;
};

function notice(
  partial: Omit<PreStocksConversionWarning, 'checked'>,
): PreStocksConversionWarning {
  return { ...partial, checked: PRESTOCKS_CHECKED };
}

/**
 * Official "No longer pre-IPO" names from https://prestocks.com/products
 * (Anthropic Post-IPO, SpaceX Post-IPO, xAI Acquired). Deadlines from the
 * official product pages / frontend schedule. No warning if unconfirmed.
 */
export const PRESTOCKS_CONVERSION_WARNINGS: Record<string, PreStocksConversionWarning> = {
  SPACEX: notice({
    symbol: 'SPACEX',
    status: 'Post-IPO',
    deadline: '2 May 2027 UTC',
    deadlineEstimated: false,
    summary:
      'PreStocks marks SpaceX as Post-IPO. Holders need to convert into the public stock token (SPCX, issued by Sunrise) before the conversion deadline of 2 May 2027 UTC. After that deadline, PreStocks says tokens do not expire, but 1:1 conversion liquidity is no longer guaranteed.',
    short: 'Post-IPO — convert by 2 May 2027 UTC',
    sourceHref: `${PRESTOCKS_ORIGIN}/spacex`,
    sourceLabel: 'prestocks.com/spacex',
  }),
  ANTHROPIC: notice({
    symbol: 'ANTHROPIC',
    status: 'Post-IPO',
    deadline: '17 August 2027 UTC',
    deadlineEstimated: true,
    summary:
      'PreStocks marks Anthropic as Post-IPO. Holders need to convert into the public stock token (ANT, issued by Sunrise) before the conversion deadline, which PreStocks estimates at 17 August 2027 UTC and says may be earlier. After that deadline, PreStocks says tokens do not expire, but 1:1 conversion liquidity is no longer guaranteed.',
    short: 'Post-IPO — convert by 17 August 2027 UTC (estimated, may be earlier)',
    sourceHref: `${PRESTOCKS_ORIGIN}/anthropic`,
    sourceLabel: 'prestocks.com/anthropic',
  }),
  XAI: notice({
    symbol: 'XAI',
    status: 'Acquired',
    deadline: '12 September 2026 UTC',
    deadlineEstimated: false,
    summary:
      'PreStocks marks xAI as acquired. The official conversion deadline was 12 September 2026 UTC and has now passed. PreStocks says xAI PreStocks do not expire and can still be converted into SpaceX PreStocks, but liquidity at the full ratio is no longer guaranteed.',
    short: 'Acquired — conversion deadline passed 12 September 2026 UTC',
    sourceHref: `${PRESTOCKS_ORIGIN}/spacex`,
    sourceLabel: 'prestocks.com/spacex',
  }),
};

export function officialPreStocksSymbol(
  token: Pick<StockToken, 'symbol' | 'mint'>,
): string | null {
  const byMint = PRESTOCKS_MINTS[token.mint];
  if (byMint) return byMint;
  const sym = token.symbol.replace(/\s+/g, '').toUpperCase();
  return PRESTOCKS_SLUGS[sym] ? sym : null;
}

/** Official product page, or null when the symbol is not on the PreStocks sitemap. */
export function getPreStocksUrl(
  token: Pick<StockToken, 'symbol' | 'mint'>,
): string | null {
  const sym = officialPreStocksSymbol(token);
  if (!sym) return null;
  return `${PRESTOCKS_ORIGIN}/${PRESTOCKS_SLUGS[sym]}`;
}

/** Official conversion warning, or null when status is unconfirmed. */
export function getPreStocksConversionWarning(
  token: Pick<StockToken, 'symbol' | 'mint'>,
): PreStocksConversionWarning | null {
  const sym = officialPreStocksSymbol(token);
  if (!sym) return null;
  return PRESTOCKS_CONVERSION_WARNINGS[sym] ?? null;
}

/** Display form of PRESTOCKS_CHECKED, e.g. "7 Dec 2026". */
export function formatPreStocksChecked(iso: string = PRESTOCKS_CHECKED): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[m - 1]} ${y}`;
}
