import { ALL_TOKENS, underlyingTicker } from './tokens';
import { COINGECKO_MAP } from './coingecko-ids';
import { PYTH_EQUITY_FEEDS } from './pyth-equity-feeds';
import { fetchScreenerPrices } from './discover-tokens';
import { cgGet, type CgMarketRow } from './cg';

export type PremiumRow = {
  symbol: string;
  name: string;
  provider: string;
  mint: string;
  ticker: string;
  cgPrice: number;
  cgUpdatedAt: string | null;
  jupPrice: number | null;
  refPrice: number;
  /** Where the share reference price comes from. */
  refSource: string;
  refFetchedAt: string;
  premiumCg: number;
  premiumJup: number | null;
  session: 'open' | 'closed' | 'unknown';
  sessionLabel: string;
  feedId: string | null;
};

export type PremiumResult = {
  rows: PremiumRow[];
  skipped: { total: number; noCoinGeckoId: number; noCoinGeckoPrice: number; noReference: number; nonUsd: number };
  eligible: number;
  cgStatus: 'ok' | 'partial' | 'unavailable';
  referenceSource: string;
  fetchedAt: string;
};

const PROVIDERS = new Set(['xStocks', 'Ondo', 'Securitize']);
export const REFERENCE_SOURCE = 'Jupiter underlying share price (issuer reference)';

async function sessions(): Promise<Map<string, boolean>> {
  const m = new Map<string, boolean>();
  try {
    const res = await fetch('https://hermes.pyth.network/v2/price_feeds?asset_type=equity', {
      cf: { cacheTtl: 300, cacheEverything: true },
      signal: AbortSignal.timeout(8000),
    } as RequestInit);
    if (!res.ok) return m;
    const feeds = (await res.json()) as { id: string; market_hours?: { is_open: boolean } }[];
    for (const f of feeds) if (f.market_hours) m.set(f.id, f.market_hours.is_open);
  } catch { /* unknown sessions */ }
  return m;
}

export async function computePremiums(): Promise<PremiumResult> {
  const fetchedAt = new Date().toISOString();
  const tokens = ALL_TOKENS.filter((t) => PROVIDERS.has(t.provider));
  const [prices, hours] = await Promise.all([fetchScreenerPrices().catch(() => ({} as Awaited<ReturnType<typeof fetchScreenerPrices>>)), sessions()]);

  // CoinGecko category markets: 1 call per page, cached 300s, sequential for keyless rate limits.
  const cg = new Map<string, CgMarketRow>();
  let ok = 0, fail = 0;
  for (const [cat, pages] of [['xstocks-ecosystem', 1], ['ondo-tokenized-assets', 2], ['securitize-ecosystem', 1]] as const) {
    for (let p = 1; p <= pages; p++) {
      try {
        const env = await cgGet<CgMarketRow[]>(`/coins/markets?vs_currency=usd&category=${cat}&order=market_cap_desc&per_page=250&page=${p}&sparkline=true&price_change_percentage=24h`, 300);
        for (const r of env.data) cg.set(r.id, r);
        ok++;
      } catch { fail++; }
    }
  }

  const skipped = { total: 0, noCoinGeckoId: 0, noCoinGeckoPrice: 0, noReference: 0, nonUsd: 0 };
  const rows: PremiumRow[] = [];
  for (const t of tokens) {
    if (t.quoteCurrency === 'GBP') { skipped.nonUsd++; continue; }
    const coinId = COINGECKO_MAP[t.mint]?.[0];
    if (!coinId) { skipped.noCoinGeckoId++; continue; }
    const c = cg.get(coinId);
    if (!c || !c.current_price) { skipped.noCoinGeckoPrice++; continue; }
    const pr = prices[t.mint];
    const ref = pr?.stockPrice;
    if (!ref || ref <= 0) { skipped.noReference++; continue; }
    const ticker = underlyingTicker(t).replace(/\./g, '-');
    const feedId = PYTH_EQUITY_FEEDS[ticker] ?? null;
    const open = feedId ? hours.get(feedId) : undefined;
    const session = open === undefined ? 'unknown' : open ? 'open' : 'closed';
    rows.push({
      symbol: t.symbol, name: t.name, provider: t.provider, mint: t.mint, ticker,
      cgPrice: c.current_price, cgUpdatedAt: c.last_updated,
      jupPrice: pr?.price ?? null,
      refPrice: ref, refSource: REFERENCE_SOURCE, refFetchedAt: fetchedAt,
      premiumCg: (c.current_price / ref - 1) * 100,
      premiumJup: pr?.price ? (pr.price / ref - 1) * 100 : null,
      session,
      sessionLabel: session === 'open' ? 'Market open' : session === 'closed' ? 'Market closed / last print' : 'Session unknown',
      feedId,
    });
  }
  skipped.total = skipped.noCoinGeckoId + skipped.noCoinGeckoPrice + skipped.noReference + skipped.nonUsd;
  return {
    rows, skipped, eligible: tokens.length,
    cgStatus: fail === 0 ? 'ok' : ok > 0 ? 'partial' : 'unavailable',
    referenceSource: REFERENCE_SOURCE, fetchedAt,
  };
}
