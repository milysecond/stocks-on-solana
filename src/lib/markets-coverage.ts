/**
 * Map tokenized stocks to the cash exchange their underlying lists on,
 * then roll up coverage (token counts and issuers) per exchange and country.
 *
 * Rules:
 *  - An explicit token.venue (LSE / NYSE / NASDAQ) always wins.
 *  - Otherwise a curated underlying-ticker map is used for well-known US names.
 *  - Remaining US-listed tokens (no venue, or venue absent which this site
 *    treats as a US listing) count on the US country page only, not on
 *    NYSE or Nasdaq, so we never invent a listing venue.
 *  - Private / pre-IPO names are excluded from exchange coverage.
 */

import type { StockToken, TokenProvider } from './tokens';
import { EXCHANGES, type StockExchange } from './markets';

export type CoverageState = 'covered' | 'coming-soon' | 'none';

export type CoveredToken = {
  symbol: string;
  name: string;
  mint: string;
  provider: TokenProvider;
  company: string;
};

export type ExchangeCoverage = {
  exchangeId: string;
  state: CoverageState;
  tokenCount: number;
  issuers: TokenProvider[];
  tokens: CoveredToken[];
};

export type CountryCoverage = {
  countryCode: string;
  tokenCount: number;
  unclassifiedCount: number;
  issuers: TokenProvider[];
  unclassified: CoveredToken[];
};

/** Known private or unlisted underlyings — not a cash-exchange listing. */
const UNLISTED = new Set([
  'OPENAI',
  'ANTHROPIC',
  'ANT',
  'ANDURIL',
  'SPACE',
  'SPC',
  'SPCX',
  'KALSHI',
  'POLYMARKET',
]);

/**
 * Curated US listing venues for well-known underlyings.
 * Only names we can place confidently. ETFs that trade on NYSE Arca / Cboe
 * are left unclassified rather than counted as NYSE or Nasdaq listings.
 */
const US_LISTING: Record<string, 'nyse' | 'nasdaq'> = {
  // Nasdaq
  AAPL: 'nasdaq',
  ABNB: 'nasdaq',
  ADBE: 'nasdaq',
  ADI: 'nasdaq',
  ADSK: 'nasdaq',
  AEP: 'nasdaq',
  AFRM: 'nasdaq',
  AMC: 'nasdaq',
  AMD: 'nasdaq',
  AMGN: 'nasdaq',
  AMZN: 'nasdaq',
  ANET: 'nasdaq',
  APP: 'nasdaq',
  ARM: 'nasdaq',
  ASTS: 'nasdaq',
  AVGO: 'nasdaq',
  AZN: 'nasdaq',
  BKNG: 'nasdaq',
  BTBT: 'nasdaq',
  CDNS: 'nasdaq',
  CLSK: 'nasdaq',
  CMCSA: 'nasdaq',
  COHR: 'nasdaq',
  COIN: 'nasdaq',
  CORZ: 'nasdaq',
  COST: 'nasdaq',
  CRWD: 'nasdaq',
  CRWV: 'nasdaq',
  CSCO: 'nasdaq',
  DASH: 'nasdaq',
  DDOG: 'nasdaq',
  EBAY: 'nasdaq',
  EQIX: 'nasdaq',
  FLEX: 'nasdaq',
  FTNT: 'nasdaq',
  GLXY: 'nasdaq',
  GME: 'nasdaq',
  GOOG: 'nasdaq',
  GOOGL: 'nasdaq',
  HOOD: 'nasdaq',
  HUT: 'nasdaq',
  INTC: 'nasdaq',
  INTU: 'nasdaq',
  IREN: 'nasdaq',
  ISRG: 'nasdaq',
  KLAC: 'nasdaq',
  LITE: 'nasdaq',
  LRCX: 'nasdaq',
  LUNR: 'nasdaq',
  MARA: 'nasdaq',
  MCHP: 'nasdaq',
  MELI: 'nasdaq',
  META: 'nasdaq',
  MRNA: 'nasdaq',
  MRVL: 'nasdaq',
  MSFT: 'nasdaq',
  MSTR: 'nasdaq',
  MU: 'nasdaq',
  NFLX: 'nasdaq',
  NVDA: 'nasdaq',
  NXPI: 'nasdaq',
  OKLO: 'nasdaq',
  ON: 'nasdaq',
  OPEN: 'nasdaq',
  PANW: 'nasdaq',
  PEP: 'nasdaq',
  PLTR: 'nasdaq',
  PYPL: 'nasdaq',
  QCOM: 'nasdaq',
  QUBT: 'nasdaq',
  RBLX: 'nasdaq',
  RDDT: 'nasdaq',
  REGN: 'nasdaq',
  RGTI: 'nasdaq',
  RIOT: 'nasdaq',
  RIVN: 'nasdaq',
  RKLB: 'nasdaq',
  ROKU: 'nasdaq',
  SBET: 'nasdaq',
  SBUX: 'nasdaq',
  SMCI: 'nasdaq',
  SNDK: 'nasdaq',
  SNPS: 'nasdaq',
  SOFI: 'nasdaq',
  STX: 'nasdaq',
  TEAM: 'nasdaq',
  TER: 'nasdaq',
  TMUS: 'nasdaq',
  TSLA: 'nasdaq',
  TTWO: 'nasdaq',
  TXN: 'nasdaq',
  UPST: 'nasdaq',
  VRTX: 'nasdaq',
  WBA: 'nasdaq',
  WBD: 'nasdaq',
  WDC: 'nasdaq',
  WULF: 'nasdaq',
  ZM: 'nasdaq',
  // NYSE
  ABBV: 'nyse',
  ABT: 'nyse',
  ACN: 'nyse',
  AMT: 'nyse',
  APO: 'nyse',
  AXP: 'nyse',
  BA: 'nyse',
  BABA: 'nyse',
  BAC: 'nyse',
  BAM: 'nyse',
  BBAI: 'nyse',
  BLK: 'nyse',
  BMNR: 'nyse',
  'BRK.B': 'nyse',
  BRKB: 'nyse',
  BX: 'nyse',
  C: 'nyse',
  CARR: 'nyse',
  CAT: 'nyse',
  CCI: 'nyse',
  CIEN: 'nyse',
  CMG: 'nyse',
  COF: 'nyse',
  COP: 'nyse',
  CRCL: 'nyse',
  CRM: 'nyse',
  CVNA: 'nyse',
  CVS: 'nyse',
  CVX: 'nyse',
  D: 'nyse',
  DE: 'nyse',
  DELL: 'nyse',
  DHR: 'nyse',
  DIS: 'nyse',
  DUK: 'nyse',
  ETN: 'nyse',
  F: 'nyse',
  FCX: 'nyse',
  FI: 'nyse',
  FIG: 'nyse',
  GD: 'nyse',
  GE: 'nyse',
  GM: 'nyse',
  GS: 'nyse',
  HD: 'nyse',
  HON: 'nyse',
  HPE: 'nyse',
  HPQ: 'nyse',
  HWM: 'nyse',
  IBM: 'nyse',
  IONQ: 'nyse',
  ITW: 'nyse',
  JNJ: 'nyse',
  JPM: 'nyse',
  KKR: 'nyse',
  KO: 'nyse',
  LHX: 'nyse',
  LIN: 'nyse',
  LLY: 'nyse',
  LMT: 'nyse',
  LOW: 'nyse',
  MA: 'nyse',
  MCD: 'nyse',
  MDT: 'nyse',
  MO: 'nyse',
  MRK: 'nyse',
  MS: 'nyse',
  NEE: 'nyse',
  NKE: 'nyse',
  NOC: 'nyse',
  NOW: 'nyse',
  NVO: 'nyse',
  O: 'nyse',
  ORCL: 'nyse',
  OTIS: 'nyse',
  OXY: 'nyse',
  PCG: 'nyse',
  PFE: 'nyse',
  PG: 'nyse',
  PH: 'nyse',
  PINS: 'nyse',
  PLD: 'nyse',
  PM: 'nyse',
  PNC: 'nyse',
  QBTS: 'nyse',
  RTX: 'nyse',
  SCHW: 'nyse',
  SECZ: 'nyse',
  SHOP: 'nyse',
  SLB: 'nyse',
  SNAP: 'nyse',
  SNOW: 'nyse',
  SO: 'nyse',
  SPG: 'nyse',
  SPOT: 'nyse',
  SQ: 'nyse',
  SRE: 'nyse',
  SYK: 'nyse',
  T: 'nyse',
  TDG: 'nyse',
  TFC: 'nyse',
  TGT: 'nyse',
  TJX: 'nyse',
  TMO: 'nyse',
  TSM: 'nyse',
  TT: 'nyse',
  UBER: 'nyse',
  UNH: 'nyse',
  UNP: 'nyse',
  USB: 'nyse',
  V: 'nyse',
  VRT: 'nyse',
  VST: 'nyse',
  VZ: 'nyse',
  WELL: 'nyse',
  WFC: 'nyse',
  WMT: 'nyse',
  XOM: 'nyse',
  XYZ: 'nyse',
};

const VENUE_TO_EXCHANGE: Record<string, string> = {
  LSE: 'lse',
  NYSE: 'nyse',
  NASDAQ: 'nasdaq',
};

export function underlyingTicker(token: Pick<StockToken, 'symbol' | 'company' | 'provider'>): string {
  if (token.company) return token.company.toUpperCase().replace(/\s+/g, '');
  const raw = token.symbol.trim();
  const upper = raw.toUpperCase();
  const provider = token.provider;

  if (provider === 'xStocks' && (raw.endsWith('x') || raw.endsWith('X'))) {
    return upper.slice(0, -1);
  }
  if ((provider === 'Ondo' || upper.endsWith('ON')) && upper.endsWith('ON') && upper.length > 3) {
    // Ondo tickers are like AAPLon / SPYon. Avoid stripping "ON" from names such as "ION".
    if (raw.endsWith('on') || raw.endsWith('On') || provider === 'Ondo') {
      return upper.slice(0, -2);
    }
  }
  return upper;
}

export function isUnlistedUnderlying(ticker: string): boolean {
  return UNLISTED.has(ticker.toUpperCase());
}

/**
 * Resolve a token to a curated exchange id, or:
 *  - 'us' for a US listing whose NYSE/Nasdaq venue we have not classified
 *  - null if the underlying is unlisted / private, or we cannot tell
 */
export function listingExchangeId(token: StockToken): string | 'us' | null {
  const ticker = underlyingTicker(token);
  if (isUnlistedUnderlying(ticker)) return null;

  if (token.venue && VENUE_TO_EXCHANGE[token.venue]) {
    return VENUE_TO_EXCHANGE[token.venue];
  }

  const mapped = US_LISTING[ticker] ?? US_LISTING[ticker.replace('.', '')];
  if (mapped) return mapped;

  // Site convention: a missing venue means a US listing (see StockToken.venue).
  if (!token.venue) return 'us';
  return null;
}

function uniqueIssuers(tokens: CoveredToken[]): TokenProvider[] {
  return [...new Set(tokens.map((t) => t.provider))].sort();
}

function asCovered(token: StockToken, company: string): CoveredToken {
  return {
    symbol: token.symbol,
    name: token.name,
    mint: token.mint,
    provider: token.provider,
    company,
  };
}

export function computeCoverage(tokens: readonly StockToken[]): {
  byExchange: Record<string, ExchangeCoverage>;
  byCountry: Record<string, CountryCoverage>;
} {
  const buckets = new Map<string, CoveredToken[]>();
  const unclassifiedUs: CoveredToken[] = [];

  for (const token of tokens) {
    if (!token.mint) continue;
    const company = underlyingTicker(token);
    const id = listingExchangeId(token);
    const row = asCovered(token, company);
    if (id === 'us') {
      unclassifiedUs.push(row);
      continue;
    }
    if (!id) continue;
    const list = buckets.get(id);
    if (list) list.push(row);
    else buckets.set(id, [row]);
  }

  const byExchange: Record<string, ExchangeCoverage> = {};
  for (const ex of EXCHANGES) {
    const list = buckets.get(ex.id) ?? [];
    // Unique by mint
    const seen = new Set<string>();
    const unique = list.filter((t) => {
      if (seen.has(t.mint)) return false;
      seen.add(t.mint);
      return true;
    });
    let state: CoverageState = unique.length > 0 ? 'covered' : 'none';
    if (ex.comingSoon && unique.length === 0) state = 'coming-soon';
    byExchange[ex.id] = {
      exchangeId: ex.id,
      state,
      tokenCount: unique.length,
      issuers: uniqueIssuers(unique),
      tokens: unique.sort((a, b) => a.symbol.localeCompare(b.symbol)),
    };
  }

  const byCountry: Record<string, CountryCoverage> = {};
  const countries = new Set(EXCHANGES.map((e) => e.countryCode));
  for (const code of countries) {
    const exchanges = EXCHANGES.filter((e) => e.countryCode === code);
    const merged: CoveredToken[] = [];
    const seen = new Set<string>();
    for (const ex of exchanges) {
      for (const t of byExchange[ex.id].tokens) {
        if (seen.has(t.mint)) continue;
        seen.add(t.mint);
        merged.push(t);
      }
    }
    const extra = code === 'us' ? unclassifiedUs.filter((t) => !seen.has(t.mint)) : [];
    for (const t of extra) seen.add(t.mint);
    const all = [...merged, ...extra];
    byCountry[code] = {
      countryCode: code,
      tokenCount: all.length,
      unclassifiedCount: extra.length,
      issuers: uniqueIssuers(all),
      unclassified: extra.sort((a, b) => a.symbol.localeCompare(b.symbol)),
    };
  }

  return { byExchange, byCountry };
}

export function coverageLabel(cov: ExchangeCoverage): string {
  if (cov.state === 'coming-soon') return 'Coming soon';
  if (cov.state === 'covered') {
    return cov.tokenCount === 1 ? '1 token' : `${cov.tokenCount} tokens`;
  }
  return 'None yet';
}

export type BrokerPartner = {
  id: string;
  name: string;
  countryCodes: string[];
  url?: string;
};

/** Stub for the future Alpaca broker-partner layer. */
export const BROKER_PARTNERS: readonly BrokerPartner[] = [];

export function brokersForCountry(_countryCode: string): BrokerPartner[] {
  return [];
}

export function exchangesForCountry(code: string): StockExchange[] {
  return EXCHANGES.filter((e) => e.countryCode === code.toLowerCase());
}
