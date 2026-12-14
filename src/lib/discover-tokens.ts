import { ALL_TOKENS, StockToken, TokenProvider } from './tokens';
import { gbpFromUsd } from './money';
import { XSTOCKS_UK } from './xstocks-uk';
import { SECURITIZE_TOKENS } from './securitize';
import { providerFromVerifiedMint } from './issuers';
import { SUNRISE_NEW_STOCKS } from './sunrise';

const DATAPI_BASE = 'https://datapi.jup.ag/v2/assets/stocks/24h';

export interface ScreenerAsset {
  id: string;
  name: string;
  symbol: string;
  icon?: string;
  usdPrice?: number;
  liquidity?: number;
  mcap?: number;
  tags?: string[];
  /** ISO mint / listing time from Jupiter */
  createdAt?: string;
  firstPool?: { id?: string; createdAt?: string };
  stockData?: { id: string; price: number; mcap: number; updatedAt: string };
  stats24h?: {
    priceChange?: number;
    buyVolume?: number;
    sellVolume?: number;
    holderChange?: number;
  };
}

export type PriceEntry = {
  price: number | null;
  change24h: number | null;
  volume24h: number | null;
  liquidity: number | null;
  /** Issuer/Jupiter reference in USD. UK LSE prints are converted to USD upstream. */
  stockPrice: number | null;
  /** Underlying print in its listing currency (GBP pounds for LSE). */
  stockPriceLocal: number | null;
  quoteCurrency: 'USD' | 'GBP';
  mcap: number | null;
  underlyingMcap: number | null;
};

export type ScreenerBundle = {
  tokens: StockToken[];
  prices: Record<string, PriceEntry>;
  /** mint → unix seconds (from Jupiter createdAt / firstPool) */
  ages: Record<string, number>;
  updatedAt: number;
};

const PROVIDER_LABEL: Record<string, TokenProvider> = {
  xstocks: 'xStocks',
  backpack: 'Sunrise',
  ondo: 'Ondo',
  prestocks: 'PreStocks',
  shift: 'Shift',
  tessera: 'Tessera',
  superstate: 'Superstate',
};

const PAGE_SIZE = 50;
/** Shared edge-isolate cache — one Jupiter crawl for token-list + prices */
const CACHE_TTL_MS = 25_000;

let memCache: { at: number; assets: ScreenerAsset[] } | null = null;
let inflight: Promise<ScreenerAsset[]> | null = null;

/** Prefer token createdAt, else first pool time → unix seconds */
function assetAgeUnix(asset: ScreenerAsset): number | null {
  const raw = asset.createdAt || asset.firstPool?.createdAt;
  if (!raw) return null;
  const ms = Date.parse(raw);
  if (Number.isNaN(ms)) return null;
  return Math.floor(ms / 1000);
}

function assetsToAges(assets: ScreenerAsset[]): Record<string, number> {
  const ages: Record<string, number> = {};
  for (const a of assets) {
    const ts = assetAgeUnix(a);
    if (ts != null) ages[a.id] = ts;
  }
  return ages;
}

function cleanName(name: string): string {
  return name
    .replace(/\s*[-–—]\s*Backpack Securities\s*$/i, '')
    .replace(/\s*\(Ondo Tokenized\)\s*$/i, '')
    .replace(/\s+xStock\s*$/i, '')
    .replace(/\s+PreStocks?\s*$/i, '')
    .replace(/\s*\(Ondo Tokenized Stock\)\s*$/i, '')
    .trim();
}

function providerFromAsset(asset: ScreenerAsset): TokenProvider {
  const sid = (asset.stockData?.id || '').toLowerCase();
  if (sid && PROVIDER_LABEL[sid]) return PROVIDER_LABEL[sid];
  const tags = (asset.tags || []).map((t) => t.toLowerCase());
  for (const [key, label] of Object.entries(PROVIDER_LABEL)) {
    if (tags.includes(key)) return label;
  }
  if (tags.includes('backpack')) return 'Sunrise';
  return 'Other';
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Per-page retry policy for Jupiter datapi (429 / 5xx / network errors). */
const PAGE_ATTEMPTS = 3;
const RETRY_BASE_MS = 300;
/** Never wait longer than this on a single Retry-After, to stay inside request time limits. */
const RETRY_AFTER_CAP_MS = 1_000;
/** Total time budget for retries across one crawl. */
const RETRY_BUDGET_MS = 8_000;

type RetryBudget = { deadline: number };

function parseRetryAfter(h: string | null): number | null {
  if (!h) return null;
  const secs = Number(h);
  if (Number.isFinite(secs)) return Math.max(0, secs * 1000);
  const at = Date.parse(h);
  return Number.isNaN(at) ? null : Math.max(0, at - Date.now());
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 408 || status >= 500;
}

/**
 * Fetch JSON with up to PAGE_ATTEMPTS attempts. Retries 429/5xx/network errors with
 * exponential backoff + jitter, honouring Retry-After (capped) when present.
 */
async function fetchJsonWithRetry<T>(
  url: string,
  label: string,
  budget: RetryBudget,
  maxAttempts: number = PAGE_ATTEMPTS,
): Promise<T> {
  let lastErr: unknown = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let retryAfter: number | null = null;
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        next: { revalidate: 20 },
      } as RequestInit);
      if (res.ok) return (await res.json()) as T;
      lastErr = new Error(`${label} returned ${res.status}`);
      if (!isRetryableStatus(res.status)) throw lastErr;
      retryAfter = parseRetryAfter(res.headers.get('retry-after'));
    } catch (e) {
      lastErr = e;
      if (e instanceof Error && /returned 4\d\d/.test(e.message) && !/returned (408|429)/.test(e.message)) throw e;
    }
    if (attempt === maxAttempts) break;
    const backoff = RETRY_BASE_MS * 2 ** (attempt - 1);
    const jittered = backoff + Math.random() * backoff;
    const wait = retryAfter != null ? Math.min(Math.max(retryAfter, backoff), RETRY_AFTER_CAP_MS) : jittered;
    if (Date.now() + wait > budget.deadline) {
      console.warn(`[discover-tokens] ${label}: retry budget exhausted after attempt ${attempt}`);
      break;
    }
    console.warn(
      `[discover-tokens] ${label}: ${lastErr instanceof Error ? lastErr.message : String(lastErr)}; retry ${attempt + 1}/${maxAttempts} in ${Math.round(wait)}ms${retryAfter != null ? ' (Retry-After)' : ''}`,
    );
    await sleep(wait);
  }
  throw lastErr instanceof Error ? lastErr : new Error(`${label} failed`);
}

type Page = { assets: ScreenerAsset[]; total: number };

async function fetchPage(offset: number, budget: RetryBudget, attempts: number = PAGE_ATTEMPTS): Promise<Page> {
  return fetchJsonWithRetry<Page>(
    `${DATAPI_BASE}?offset=${offset}&includeOndoStatus=false`,
    `datapi offset=${offset}`,
    budget,
    attempts,
  );
}

/* ---------- Last good full crawl in the Cloudflare Cache API (per data centre) ---------- */

const LAST_GOOD_URL = 'https://sos-internal-cache.stocksonsolana.com/jupiter-stocks-last-good-v1';
const LAST_GOOD_TTL_S = 7 * 24 * 3600;
/** Don't persist a crawl that is clearly incomplete. */
const MIN_FULL_CRAWL = 1_000;

function cacheStore(): Cache | null {
  try {
    return (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

/** Keep only the fields this module reads, to keep the cached copy small. */
function slimAsset(a: ScreenerAsset): ScreenerAsset {
  const out: ScreenerAsset = { id: a.id, name: a.name, symbol: a.symbol };
  if (a.usdPrice != null) out.usdPrice = a.usdPrice;
  if (a.liquidity != null) out.liquidity = a.liquidity;
  if (a.mcap != null) out.mcap = a.mcap;
  if (a.tags) out.tags = a.tags;
  if (a.createdAt) out.createdAt = a.createdAt;
  if (a.firstPool?.createdAt) out.firstPool = { createdAt: a.firstPool.createdAt };
  if (a.stockData) out.stockData = { id: a.stockData.id, price: a.stockData.price, mcap: a.stockData.mcap, updatedAt: a.stockData.updatedAt };
  if (a.stats24h) {
    out.stats24h = {
      priceChange: a.stats24h.priceChange,
      buyVolume: a.stats24h.buyVolume,
      sellVolume: a.stats24h.sellVolume,
    };
  }
  return out;
}

type LastGood = { savedAt: number; assets: ScreenerAsset[] };
let lastGoodMem: ({ at: number } & LastGood) | null = null;

async function readLastGoodEntry(fresh = false): Promise<LastGood | null> {
  if (!fresh && lastGoodMem && Date.now() - lastGoodMem.at < 10 * 60_000) return lastGoodMem;
  const store = cacheStore();
  if (!store) return lastGoodMem;
  try {
    const hit = await store.match(new Request(LAST_GOOD_URL));
    if (!hit) return lastGoodMem;
    const data = (await hit.json()) as { savedAt?: number; assets?: ScreenerAsset[] };
    if (!Array.isArray(data.assets) || data.assets.length === 0) return lastGoodMem;
    lastGoodMem = { at: Date.now(), savedAt: Number(data.savedAt) || 0, assets: data.assets };
    return lastGoodMem;
  } catch {
    return lastGoodMem;
  }
}

async function readLastGood(): Promise<ScreenerAsset[] | null> {
  return (await readLastGoodEntry())?.assets ?? null;
}

async function writeLastGood(assets: ScreenerAsset[]): Promise<void> {
  lastGoodMem = { at: Date.now(), savedAt: Date.now(), assets };
  const store = cacheStore();
  if (!store || assets.length < MIN_FULL_CRAWL) return;
  try {
    const body = JSON.stringify({ savedAt: Date.now(), assets: assets.map(slimAsset) });
    await store.put(
      new Request(LAST_GOOD_URL),
      new Response(body, {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${LAST_GOOD_TTL_S}` },
      }),
    );
  } catch (e) {
    console.warn('[discover-tokens] could not store last good crawl:', e);
  }
}

/** Remember the last good crawl in this isolate for STALE_TTL_MS when a crawl fails. */
const STALE_TTL_MS = 20_000;
let staleServedAt = 0;

/**
 * Fetch ALL tokenized stocks Jupiter indexes.
 * Single-flight + 25s memory cache so concurrent API routes share one crawl.
 */
async function fetchAllScreenerAssets(): Promise<ScreenerAsset[]> {
  const now = Date.now();
  if (memCache && now - memCache.at < CACHE_TTL_MS) {
    return memCache.assets;
  }
  // After a failed crawl, briefly serve the last good list instead of hammering a rate-limited API.
  if (memCache && staleServedAt && now - staleServedAt < STALE_TTL_MS) {
    return memCache.assets;
  }
  if (inflight) return inflight;

  // Another isolate in this data centre may have crawled recently: reuse its saved copy
  // instead of starting a new ~44-page crawl (cache-busted requests bypass the CDN cache).
  const shared = await readLastGoodEntry(true);
  if (shared && shared.savedAt && now - shared.savedAt < CACHE_TTL_MS && shared.assets.length >= MIN_FULL_CRAWL) {
    memCache = { at: shared.savedAt, assets: shared.assets };
    staleServedAt = 0;
    return shared.assets;
  }
  if (inflight) return inflight;

  inflight = (async () => {
    const budget: RetryBudget = { deadline: Date.now() + RETRY_BUDGET_MS };
    try {
      const first = await fetchPage(0, budget);
      const assets = [...(first.assets ?? [])];
      const total = first.total ?? assets.length;
      const failedOffsets: number[] = [];

      // Later pages: skip retries when the last good crawl can fill a gap (saves up to ~2s per failed page).
      const canFillGaps = Boolean(shared && shared.assets.length >= MIN_FULL_CRAWL);
      const laterPageAttempts = canFillGaps ? 1 : PAGE_ATTEMPTS;

      if (total > PAGE_SIZE) {
        const pageCount = Math.ceil(total / PAGE_SIZE);
        // Lower concurrency to reduce 429 bursts; still chunked-parallel.
        const offsets = Array.from({ length: pageCount - 1 }, (_, i) => (i + 1) * PAGE_SIZE);
        const CHUNK = 4;
        for (let i = 0; i < offsets.length; i += CHUNK) {
          const slice = offsets.slice(i, i + CHUNK);
          const pages = await Promise.allSettled(slice.map((o) => fetchPage(o, budget, laterPageAttempts)));
          pages.forEach((p, j) => {
            if (p.status === 'fulfilled') assets.push(...(p.value.assets ?? []));
            else failedOffsets.push(slice[j]);
          });
        }
      }

      const dedupe = (list: ScreenerAsset[]) => {
        const seen = new Set<string>();
        const out: ScreenerAsset[] = [];
        for (const a of list) {
          if (!a.id || seen.has(a.id)) continue;
          seen.add(a.id);
          out.push(a);
        }
        return out;
      };

      if (failedOffsets.length === 0) {
        const unique = dedupe(assets);
        memCache = { at: Date.now(), assets: unique };
        staleServedAt = 0;
        await writeLastGood(unique);
        return unique;
      }

      // Some pages failed after retries: fill the gaps from the last good crawl if we have one.
      const lastGood = await readLastGood();
      if (lastGood && lastGood.length > 0) {
        const fresh = dedupe(assets);
        const seen = new Set(fresh.map((a) => a.id));
        const merged = [...fresh, ...lastGood.filter((a) => !seen.has(a.id))];
        console.warn(
          `[discover-tokens] partial crawl: ${failedOffsets.length} page(s) failed (${failedOffsets.join(',')}); merged ${fresh.length} fresh + last good → ${merged.length} assets`,
        );
        memCache = { at: Date.now(), assets: merged };
        staleServedAt = Date.now();
        return merged;
      }
      // No last good crawl anywhere: a mostly complete partial crawl still beats the static list.
      const partial = dedupe(assets);
      if (partial.length >= Math.max(ALL_TOKENS.length, total * 0.8)) {
        console.warn(`[discover-tokens] partial crawl: ${failedOffsets.length} page(s) failed, no last good crawl; serving ${partial.length}/${total} fresh assets`);
        memCache = { at: Date.now(), assets: partial };
        staleServedAt = Date.now();
        return partial;
      }
      throw new Error(`datapi crawl incomplete: ${failedOffsets.length} page(s) failed and no last good crawl`);
    } catch (e) {
      const lastGood = (memCache && memCache.assets.length >= MIN_FULL_CRAWL ? memCache.assets : null) ?? (await readLastGood());
      if (lastGood && lastGood.length > 0) {
        console.warn(`[discover-tokens] crawl failed (${e instanceof Error ? e.message : String(e)}); serving last good crawl (${lastGood.length} assets)`);
        memCache = { at: memCache?.at ?? 0, assets: lastGood };
        staleServedAt = Date.now();
        return lastGood;
      }
      throw e;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

/** @deprecated prefer fetchAllScreenerAssets */
async function fetchScreener(key: string): Promise<ScreenerAsset[]> {
  const fetchP = async (offset: number) => {
    const url = `${DATAPI_BASE}?stocks=${key}&offset=${offset}&includeOndoStatus=false`;
    return fetchJsonWithRetry<{ assets: ScreenerAsset[]; total: number }>(url, `datapi ${key}`, {
      deadline: Date.now() + RETRY_BUDGET_MS,
    });
  };
  const first = await fetchP(0);
  const assets = [...(first.assets ?? [])];
  const total = first.total ?? 0;
  if (total > PAGE_SIZE) {
    const pageCount = Math.ceil(total / PAGE_SIZE);
    const pages = await Promise.all(
      Array.from({ length: pageCount - 1 }, (_, i) => fetchP((i + 1) * PAGE_SIZE)),
    );
    for (const page of pages) assets.push(...(page.assets ?? []));
  }
  return assets;
}

function assetsToTokens(assets: ScreenerAsset[]): StockToken[] {
  const knownMints = new Map<string, StockToken>(ALL_TOKENS.map((t) => [t.mint, t]));
  const tokens = assets.map((asset): StockToken => {
    const known = knownMints.get(asset.id);
    const tagged = known?.provider ?? providerFromAsset(asset);
    const verified = providerFromVerifiedMint(asset.id);
    // Shift / Tessera / Superstate only when the mint is in the verified set.
    const provider =
      verified
      ?? (tagged === 'Shift' || tagged === 'Tessera' || tagged === 'Superstate' ? 'Other' : tagged);
    return {
      mint: asset.id,
      symbol: asset.symbol || known?.symbol || '',
      name: known?.name ?? cleanName(asset.name),
      provider,
      sector: known?.sector ?? 'Other',
      company: known?.company,
      quoteCurrency: known?.quoteCurrency,
      venue: known?.venue,
      timezone: known?.timezone,
    };
  });

  // Keep verified LSE xStocks and official Securitize Stocks even if Jupiter omits them.
  const seen = new Set(tokens.map((t) => t.mint));
  for (const uk of XSTOCKS_UK) {
    if (!seen.has(uk.mint)) {
      tokens.push(uk);
      seen.add(uk.mint);
    }
  }
  for (const s of SECURITIZE_TOKENS) {
    if (!seen.has(s.mint)) {
      tokens.push(s);
      seen.add(s.mint);
    }
  }
  // Verified Backpack Securities (Sunrise) stocks that Jupiter's stocks feed does not list yet.
  for (const n of SUNRISE_NEW_STOCKS) {
    if (!seen.has(n.mint)) {
      tokens.push({ mint: n.mint, symbol: n.symbol, name: n.name, provider: 'Sunrise', sector: 'Other', company: n.symbol });
      seen.add(n.mint);
    }
  }
  return tokens;
}

/** ECB-style GBPUSD (USD per 1 pound). Used only to show the LSE print in pounds. */
async function fetchGbpUsd(): Promise<number | null> {
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=GBP&to=USD', {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { rates?: { USD?: number } };
    const rate = Number(data.rates?.USD);
    return Number.isFinite(rate) && rate > 0 ? rate : null;
  } catch {
    return null;
  }
}

function assetsToPrices(assets: ScreenerAsset[], gbpUsd: number | null): Record<string, PriceEntry> {
  const ukMints = new Set(XSTOCKS_UK.map((t) => t.mint));
  const priceMap: Record<string, PriceEntry> = {};
  for (const asset of assets) {
    const vol24h = asset.stats24h
      ? (asset.stats24h.buyVolume ?? 0) + (asset.stats24h.sellVolume ?? 0)
      : null;
    const isUk = ukMints.has(asset.id);
    // Jupiter stockData.price matches the xStocks USD quote, not the LSE pence print.
    const stockUsd = asset.stockData?.price ?? null;
    priceMap[asset.id] = {
      price: asset.usdPrice ?? null,
      change24h: asset.stats24h?.priceChange ?? null,
      volume24h: vol24h,
      liquidity: asset.liquidity ?? null,
      stockPrice: stockUsd,
      stockPriceLocal: isUk ? gbpFromUsd(stockUsd, gbpUsd) : null,
      quoteCurrency: isUk ? 'GBP' : 'USD',
      mcap: asset.mcap ?? null,
      underlyingMcap: asset.stockData?.mcap ?? null,
    };
  }
  // Mark Securitize mints as loaded even when Jupiter has no USD mark (do not invent prices).
  const empty: PriceEntry = {
    price: null, change24h: null, volume24h: null, liquidity: null,
    stockPrice: null, stockPriceLocal: null, quoteCurrency: 'USD',
    mcap: null, underlyingMcap: null,
  };
  for (const s of SECURITIZE_TOKENS) {
    if (!(s.mint in priceMap)) priceMap[s.mint] = { ...empty };
  }
  return priceMap;
}

export async function discoverTokens(): Promise<StockToken[]> {
  try {
    const assets = await fetchAllScreenerAssets();
    const discovered = assetsToTokens(assets);
    return discovered.length > 0 ? discovered : ALL_TOKENS;
  } catch (e) {
    console.error('[discover-tokens] Falling back to static list (no last good crawl):', e);
    return ALL_TOKENS;
  }
}

export async function fetchScreenerPrices(): Promise<Record<string, PriceEntry>> {
  try {
    const [all, gbpUsd] = await Promise.all([fetchAllScreenerAssets(), fetchGbpUsd()]);
    return assetsToPrices(all, gbpUsd);
  } catch (e) {
    console.error('[discover-tokens] fetchScreenerPrices failed:', e);
    return {};
  }
}

/** One crawl → tokens + prices (preferred bootstrap) */
export async function fetchScreenerBundle(): Promise<ScreenerBundle> {
  try {
    const [assets, gbpUsd] = await Promise.all([fetchAllScreenerAssets(), fetchGbpUsd()]);
    const tokens = assetsToTokens(assets);
    return {
      tokens: tokens.length > 0 ? tokens : ALL_TOKENS,
      prices: assetsToPrices(assets, gbpUsd),
      ages: assetsToAges(assets),
      updatedAt: Date.now(),
    };
  } catch (e) {
    console.error('[discover-tokens] bundle failed:', e);
    return { tokens: ALL_TOKENS, prices: {}, ages: {}, updatedAt: Date.now() };
  }
}

/** Ages only — same Jupiter crawl/cache, no RPC history walks */
export async function fetchTokenAges(): Promise<Record<string, number>> {
  try {
    const assets = await fetchAllScreenerAssets();
    return assetsToAges(assets);
  } catch (e) {
    console.error('[discover-tokens] ages failed:', e);
    return {};
  }
}

export { fetchScreener, fetchAllScreenerAssets, PROVIDER_LABEL, cleanName };
