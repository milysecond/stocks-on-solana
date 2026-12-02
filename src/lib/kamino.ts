/**
 * Live Kamino Lend metrics for tokenized-stock collateral markets.
 * Source: https://api.kamino.finance (see docs.kamino.com market reserve metrics).
 * Markets are the official equity pools shown on
 * https://kamino.com/borrow?assetClass=equities: xStocks, Backpack, Superstate
 * Opening Bell, and STRCx. Non-equity reserves (stables, BTC, Treasuries) are dropped.
 */

export type KaminoReserve = {
  mint: string;
  symbol: string;
  marketName: string;
  market: string;
  maxLtv: number | null;
  borrowApy: number | null;
  supplyApy: number | null;
  totalSupplyUsd: number | null;
  totalBorrowUsd: number | null;
  kaminoUrl: string;
};

/** Official equity lending markets on Kamino (mainnet pubkeys from /v2/kamino-market). */
export const KAMINO_EQUITY_MARKETS: readonly { name: string; market: string }[] = [
  { name: 'xStocks', market: '5wJeMrUYECGq41fxRESKALVcHnNX26TAWy4W98yULsua' },
  { name: 'Backpack', market: '4iRHKGsTq3e4uut6e4PfyV9AEbNuXaMu9JaSP378p9qy' },
  { name: 'Superstate Opening Bell', market: 'CF32kn7AY8X1bW7ZkGcHc4X9ZWTxqKGCJk6QwrQkDcdw' },
  { name: 'STRCx', market: 'B7a2Dmdnfg8zfZX2814d6Xo6ctxs22jnTuCcjTq5KcPD' },
];

export const KAMINO_EQUITIES_URL = 'https://kamino.com/borrow?assetClass=equities';

export function kaminoMarketUrl(market: string): string {
  return `https://kamino.com/lending/${market}`;
}

/** Reserves that sit in these markets but are not tokenized stocks. */
const NON_EQUITY_SYMBOLS = new Set([
  'USDC',
  'USDC-DEP',
  'USDG',
  'PYUSD',
  'CASH',
  'CBBTC',
  'BTC',
  'SOL',
  'USTB',
  'USCC',
]);

const API = 'https://api.kamino.finance';
const UA = { Accept: 'application/json', 'User-Agent': 'stocksonsolana.com' };
const FRESH_MS = 60_000;
const STALE_MS = 15 * 60_000;

type Cache = { at: number; rows: KaminoReserve[] };
let cache: Cache | null = null;
let inflight: Promise<KaminoReserve[] | null> | null = null;

function num(v: unknown): number | null {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

type MetricsRow = {
  liquidityToken?: string;
  liquidityTokenMint?: string;
  maxLtv?: string | number;
  borrowApy?: string | number;
  supplyApy?: string | number;
  totalSupplyUsd?: string | number;
  totalBorrowUsd?: string | number;
};

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: UA, next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`kamino ${res.status}`);
  return res.json();
}

async function fetchMarkets(): Promise<KaminoReserve[]> {
  const out: KaminoReserve[] = [];
  for (const { name, market } of KAMINO_EQUITY_MARKETS) {
    const data = (await getJson(`${API}/kamino-market/${market}/reserves/metrics`)) as MetricsRow[];
    if (!Array.isArray(data)) throw new Error(`kamino metrics for ${name} were not a list`);
    for (const row of data) {
      const mint = typeof row.liquidityTokenMint === 'string' ? row.liquidityTokenMint : '';
      const symbol = typeof row.liquidityToken === 'string' ? row.liquidityToken : '';
      if (!mint || !symbol) continue;
      if (NON_EQUITY_SYMBOLS.has(symbol.toUpperCase())) continue;
      const maxLtv = num(row.maxLtv);
      const borrowApy = num(row.borrowApy);
      const supplyApy = num(row.supplyApy);
      const totalSupplyUsd = num(row.totalSupplyUsd);
      const totalBorrowUsd = num(row.totalBorrowUsd);
      // A row with no numeric metrics is unusable; skip rather than invent figures.
      if (maxLtv == null && borrowApy == null && totalSupplyUsd == null) continue;
      out.push({
        mint,
        symbol,
        marketName: name,
        market,
        maxLtv,
        borrowApy,
        supplyApy,
        totalSupplyUsd,
        totalBorrowUsd,
        kaminoUrl: kaminoMarketUrl(market),
      });
    }
  }
  out.sort((a, b) => (b.totalSupplyUsd ?? -1) - (a.totalSupplyUsd ?? -1));
  return out;
}

/**
 * Cached live reserves. Returns null when Kamino cannot be reached and there
 * is no still-fresh previous success, so the UI can hide rather than guess.
 */
export async function fetchKaminoEquityReserves(): Promise<KaminoReserve[] | null> {
  const now = Date.now();
  if (cache && now - cache.at < FRESH_MS) return cache.rows;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const rows = await fetchMarkets();
      cache = { at: Date.now(), rows };
      return rows;
    } catch {
      if (cache && Date.now() - cache.at < STALE_MS) return cache.rows;
      return null;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export function findKaminoReserve(
  rows: KaminoReserve[] | null,
  mint: string,
): KaminoReserve | null {
  if (!rows || !mint) return null;
  return rows.find((r) => r.mint === mint) ?? null;
}

export function formatLtv(v: number | null): string | null {
  if (v == null) return null;
  return `${(v * 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}%`;
}

export function formatApy(v: number | null): string | null {
  if (v == null) return null;
  return `${(v * 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
}

export function formatUsd(v: number | null): string | null {
  if (v == null) return null;
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `$${(v / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 2 })}M`;
  if (abs >= 1_000) return `$${(v / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}K`;
  return `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}
