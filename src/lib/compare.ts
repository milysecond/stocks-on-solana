/**
 * Cross-issuer compare: every tokenized version of the same underlying
 * across xStocks, Ondo, Sunrise, Securitize, PreStocks, Tessera, Superstate,
 * with Shift leveraged / inverse wrappers listed separately (not 1:1).
 *
 * Grouping rules (no guessed equivalences):
 *  - token.company wins when set (static lists, Securitize).
 *  - xStocks strip a trailing "x", Ondo a trailing "on". Every other issuer
 *    uses its symbol as-is (Sunrise / Securitize / Superstate list bare tickers).
 *  - COMPARE_ALIASES maps issuer-specific symbols whose on-chain name matches
 *    the same company (checked 5 Dec 2026 against the Jupiter stocks feed).
 *  - Shift wrappers only attach via LEVERAGED_UNDERLYING.
 */
import { cache } from 'react';
import { fetchScreenerBundle, type PriceEntry } from './discover-tokens';
import {
  ALL_TOKENS,
  getBackpackTradeUrl,
  getJupiterTradeUrl,
  getTokenPagePath,
  getXStocksTradeUrl,
  type StockToken,
} from './tokens';
import { getSunriseTradeUrl } from './sunrise';
import { getBybitTradeUrl, getKrakenTradeUrl } from './xstocks-exchanges';
import { getPreStocksConversionWarning, getPreStocksUrl, type PreStocksConversionWarning } from './prestocks';
import { getSecuritizeTradeUrl, SECURITIZE_STRUCTURE } from './securitize';
import { getIssuerCustody, type Custodian } from './custody';
import { ISSUER_HOME, isBadgedIssuer } from './issuers';

/** Issuer symbol → shared compare key. Names verified equal in the live feed. */
export const COMPARE_ALIASES: Record<string, string> = {
  SPACEX: 'SPCX', // PreStocks "SpaceX"
  TSPACEX: 'SPCX', // Tessera "T-SpaceX"
  ANTHROPIC: 'ANT', // PreStocks "Anthropic"
  TOPENAI: 'OPENAI', // Tessera "T-OpenAI"
  TKALSHI: 'KALSHI', // Tessera "T-Kalshi"
};

/** Shift Series Tokens (leveraged / inverse) → underlying compare key. */
export const LEVERAGED_UNDERLYING: Record<string, string> = {
  SPCX2L: 'SPCX',
  SPCX2S: 'SPCX',
  TSL2L: 'TSLA',
  TSL1S: 'TSLA',
};

/** Issuers that wrap private-company exposure; their share basis can differ. */
const PRIVATE_WRAPPERS = new Set(['PreStocks', 'Tessera']);

export function compareKey(token: Pick<StockToken, 'symbol' | 'provider' | 'company'>): string | null {
  if (token.provider === 'Shift') return null;
  const sym = token.symbol.toUpperCase();
  if (COMPARE_ALIASES[sym]) return COMPARE_ALIASES[sym];
  if (token.company) return token.company.toUpperCase();
  if (token.provider === 'xStocks') return sym.replace(/X$/, '');
  if (token.provider === 'Ondo') return sym.replace(/ON$/, '');
  return sym;
}

export function comparePath(key: string): string {
  return `/compare/${encodeURIComponent(key.toLowerCase())}`;
}

export type CompareRow = {
  token: StockToken;
  issuer: string;
  price: number | null;
  priceSource: 'feed' | 'tokens' | null;
  reference: number | null;
  premiumPct: number | null;
  liquidity: number | null;
  volume24h: number | null;
  holders: number | null;
  custody: Custodian | null;
  structure: string | null;
  privateWrapper: boolean;
  leveraged: boolean;
  links: { label: string; href: string; external: boolean }[];
  prestocksWarning: PreStocksConversionWarning | null;
};

export type CompareGroup = {
  key: string;
  name: string;
  rows: CompareRow[];
  leveraged: CompareRow[];
  issuers: string[];
  fetchedAt: string;
  holdersOk: boolean;
};

const ISSUER_ORDER = ['xStocks', 'Ondo', 'Sunrise', 'Backpack', 'Securitize', 'Superstate', 'PreStocks', 'Tessera', 'Shift', 'Other'];

function issuerLabel(p: string): string {
  return p === 'Backpack' ? 'Sunrise' : p;
}

const loadUniverse = cache(async () => {
  const bundle = await fetchScreenerBundle();
  const byMint = new Map<string, StockToken>();
  for (const t of ALL_TOKENS) if (t.mint) byMint.set(t.mint, t);
  for (const t of bundle.tokens) if (t.mint) byMint.set(t.mint, t);
  return { tokens: [...byMint.values()], prices: bundle.prices, updatedAt: bundle.updatedAt };
});

type JupTokenInfo = { id: string; holderCount?: number; usdPrice?: number; liquidity?: number };

/** Jupiter Tokens API v2 (holders + fallback price/liquidity), 100 mints per call. */
async function fetchTokenInfo(mints: string[]): Promise<{ map: Map<string, JupTokenInfo>; ok: boolean }> {
  const map = new Map<string, JupTokenInfo>();
  let ok = true;
  const chunks: string[][] = [];
  for (let i = 0; i < mints.length; i += 100) chunks.push(mints.slice(i, i + 100));
  await Promise.all(
    chunks.map(async (chunk) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      try {
        const res = await fetch(
          `https://lite-api.jup.ag/tokens/v2/search?query=${chunk.join(',')}`,
          { signal: ctrl.signal, next: { revalidate: 300 } } as RequestInit,
        );
        if (!res.ok) throw new Error(String(res.status));
        const rows = (await res.json()) as JupTokenInfo[];
        for (const r of rows) if (r?.id) map.set(r.id, r);
      } catch {
        ok = false;
      } finally {
        clearTimeout(timer);
      }
    }),
  );
  return { map, ok };
}

function issuerLinks(t: StockToken): { label: string; href: string; external: boolean }[] {
  const links: { label: string; href: string; external: boolean }[] = [
    { label: 'Token page', href: getTokenPagePath(t), external: false },
    { label: 'Jupiter', href: getJupiterTradeUrl(t), external: true },
  ];
  const p = t.provider;
  let issuer: string | null = null;
  if (p === 'xStocks') issuer = getXStocksTradeUrl(t);
  else if (p === 'Sunrise' || p === 'Backpack') issuer = getSunriseTradeUrl(t) ?? getBackpackTradeUrl(t);
  else if (p === 'Securitize') issuer = getSecuritizeTradeUrl(t);
  else if (isBadgedIssuer(p)) issuer = ISSUER_HOME[p];
  if (issuer) links.push({ label: issuerLabel(p), href: issuer, external: true });
  const kraken = getKrakenTradeUrl(t);
  if (kraken) links.push({ label: 'Kraken', href: kraken, external: true });
  const bybit = getBybitTradeUrl(t);
  if (bybit) links.push({ label: 'Bybit', href: bybit, external: true });
  const prestocks = getPreStocksUrl(t);
  if (prestocks) links.push({ label: 'View on PreStocks', href: prestocks, external: true });
  return links;
}

function buildRow(t: StockToken, pe: PriceEntry | undefined, info: JupTokenInfo | undefined, leveraged: boolean): CompareRow {
  let price = pe?.price ?? null;
  let priceSource: CompareRow['priceSource'] = price != null ? 'feed' : null;
  if (price == null && typeof info?.usdPrice === 'number') {
    price = info.usdPrice;
    priceSource = 'tokens';
  }
  const reference = leveraged ? null : pe?.stockPrice ?? null;
  const premiumPct =
    price != null && reference != null && reference > 0 ? (price / reference - 1) * 100 : null;
  return {
    token: t,
    issuer: issuerLabel(t.provider),
    price,
    priceSource,
    reference,
    premiumPct,
    liquidity: pe?.liquidity ?? (typeof info?.liquidity === 'number' ? info.liquidity : null),
    volume24h: pe?.volume24h ?? null,
    holders: typeof info?.holderCount === 'number' ? info.holderCount : null,
    custody: getIssuerCustody(t.provider),
    structure: t.provider === 'Securitize' ? SECURITIZE_STRUCTURE : null,
    privateWrapper: PRIVATE_WRAPPERS.has(t.provider),
    leveraged,
    links: issuerLinks(t),
    prestocksWarning: getPreStocksConversionWarning(t),
  };
}

function sortRows(rows: CompareRow[]): CompareRow[] {
  return rows.sort((a, b) => {
    const la = a.liquidity ?? -1;
    const lb = b.liquidity ?? -1;
    if (lb !== la) return lb - la;
    return ISSUER_ORDER.indexOf(a.token.provider) - ISSUER_ORDER.indexOf(b.token.provider);
  });
}

/** Count of 1:1 versions for a key (cheap; no holder lookups). */
export async function countVersions(key: string): Promise<number> {
  const { tokens } = await loadUniverse();
  const k = key.toUpperCase();
  return tokens.filter((t) => compareKey(t) === k).length;
}

export function resolveCompareKey(raw: string): string {
  const k = decodeURIComponent(raw).toUpperCase().trim();
  return COMPARE_ALIASES[k] ?? k;
}

export async function compareSummaryForToken(
  token: Pick<StockToken, 'symbol' | 'provider' | 'company'>,
): Promise<{ key: string; versions: number; leveraged: number } | null> {
  const key = compareKey(token) ?? LEVERAGED_UNDERLYING[token.symbol.toUpperCase()];
  if (!key) return null;
  const { tokens } = await loadUniverse();
  const versions = tokens.filter((t) => compareKey(t) === key).length;
  const leveraged = tokens.filter((t) => t.provider === 'Shift' && LEVERAGED_UNDERLYING[t.symbol.toUpperCase()] === key).length;
  return { key, versions, leveraged };
}

export async function loadCompareGroup(rawKey: string): Promise<CompareGroup | null> {
  const raw = decodeURIComponent(rawKey).toUpperCase().trim();
  const { tokens, prices, updatedAt } = await loadUniverse();
  const tried = new Set<string>();
  const candidates = [COMPARE_ALIASES[raw] ?? raw];
  if (raw.endsWith('X') && raw.length > 2) candidates.push(raw.slice(0, -1));
  if (raw.endsWith('ON') && raw.length > 4) candidates.push(raw.slice(0, -2));
  let key = '';
  let versions: StockToken[] = [];
  for (const c of candidates) {
    if (tried.has(c)) continue;
    tried.add(c);
    const hit = tokens.filter((t) => compareKey(t) === c);
    if (hit.length) {
      key = c;
      versions = hit;
      break;
    }
  }
  if (!versions.length) return null;
  const lev = tokens.filter((t) => t.provider === 'Shift' && LEVERAGED_UNDERLYING[t.symbol.toUpperCase()] === key);
  const { map, ok } = await fetchTokenInfo([...versions, ...lev].map((t) => t.mint));
  const rows = sortRows(versions.map((t) => buildRow(t, prices[t.mint], map.get(t.mint), false)));
  const leveraged = sortRows(lev.map((t) => buildRow(t, prices[t.mint], map.get(t.mint), true)));
  const named = versions.find((t) => t.provider === 'xStocks') ?? versions.find((t) => t.provider === 'Ondo') ?? versions[0];
  const name = named.name.replace(/^T-/, '');
  const issuers = [...new Set(rows.map((r) => r.issuer))];
  return { key, name, rows, leveraged, issuers, fetchedAt: new Date(updatedAt).toISOString(), holdersOk: ok };
}

export type CompareIndexEntry = {
  key: string;
  name: string;
  issuers: string[];
  versions: number;
  volume24h: number;
  liquidity: number;
};

/** Underlyings with 2+ issuers, ranked by combined 24h volume. */
export async function loadCompareIndex(): Promise<CompareIndexEntry[]> {
  const { tokens, prices } = await loadUniverse();
  const groups = new Map<string, StockToken[]>();
  for (const t of tokens) {
    const k = compareKey(t);
    if (!k) continue;
    const g = groups.get(k);
    if (g) g.push(t);
    else groups.set(k, [t]);
  }
  const out: CompareIndexEntry[] = [];
  for (const [key, list] of groups) {
    const issuers = [...new Set(list.map((t) => issuerLabel(t.provider)))];
    if (issuers.length < 2) continue;
    const named = list.find((t) => t.provider === 'xStocks') ?? list.find((t) => t.provider === 'Ondo') ?? list[0];
    out.push({
      key,
      name: named.name.replace(/^T-/, ''),
      issuers: issuers.sort((a, b) => ISSUER_ORDER.indexOf(a) - ISSUER_ORDER.indexOf(b)),
      versions: list.length,
      volume24h: list.reduce((s, t) => s + (prices[t.mint]?.volume24h ?? 0), 0),
      liquidity: list.reduce((s, t) => s + (prices[t.mint]?.liquidity ?? 0), 0),
    });
  }
  return out.sort((a, b) => b.volume24h - a.volume24h);
}
