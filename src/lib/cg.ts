// Server-side CoinGecko client. The key (COINGECKO_API_KEY) is read from Cloudflare env at
// runtime and never sent to the browser. Without a key we use the keyless public API.
export type CgEnvelope<T> = { data: T; source: 'coingecko'; fetchedAt: string; stale?: boolean };

const FRESH_FALLBACK_TTL = 86400; // keep a day-long copy to survive 429s

function cfg() {
  const key = process.env.COINGECKO_API_KEY || '';
  const tier = (process.env.COINGECKO_API_TIER || 'demo').toLowerCase() === 'pro' ? 'pro' : 'demo';
  if (!key) return { base: 'https://api.coingecko.com/api/v3', headers: {} as Record<string, string>, keyed: false };
  return tier === 'pro'
    ? { base: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': key }, keyed: true }
    : { base: 'https://api.coingecko.com/api/v3', headers: { 'x-cg-demo-api-key': key }, keyed: true };
}

export const cgKeyed = () => cfg().keyed;

function cacheStore(): Cache | null {
  try {
    return (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

/** GET a CoinGecko path with Cache API caching (ttl seconds) and a stale fallback on errors/429. */
export async function cgGet<T>(path: string, ttl: number): Promise<CgEnvelope<T>> {
  const c = cfg();
  const store = cacheStore();
  const freshKey = new Request(`https://cg-cache.stocksonsolana.com${path}`);
  const staleKey = new Request(`https://cg-cache.stocksonsolana.com/stale${path}`);
  if (store) {
    const hit = await store.match(freshKey);
    if (hit) return (await hit.json()) as CgEnvelope<T>;
  }
  try {
    const res = await fetch(`${c.base}${path}`, {
      headers: { Accept: 'application/json', ...c.headers },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`coingecko ${res.status}`);
    const env: CgEnvelope<T> = { data: (await res.json()) as T, source: 'coingecko', fetchedAt: new Date().toISOString() };
    if (store) {
      const body = JSON.stringify(env);
      await store.put(freshKey, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, s-maxage=${ttl}` } }));
      await store.put(staleKey, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, s-maxage=${FRESH_FALLBACK_TTL}` } }));
    }
    return env;
  } catch (e) {
    if (store) {
      const old = await store.match(staleKey);
      if (old) return { ...((await old.json()) as CgEnvelope<T>), stale: true };
    }
    throw e;
  }
}

export function cgJson<T>(env: CgEnvelope<T>, ttl: number) {
  return new Response(JSON.stringify(env), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, s-maxage=${ttl}, stale-while-revalidate=${ttl}` },
  });
}

export function cgError(e: unknown) {
  const msg = e instanceof Error ? e.message : 'upstream error';
  const rate = /429/.test(msg);
  return new Response(JSON.stringify({ data: null, source: 'coingecko', error: rate ? 'rate_limited' : 'unavailable', fetchedAt: new Date().toISOString() }), {
    status: rate ? 429 : 502,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, s-maxage=30' },
  });
}

export const CG_CATEGORIES = ['xstocks-ecosystem', 'ondo-tokenized-assets', 'securitize-ecosystem'] as const;

export type CgMarketRow = {
  id: string;
  current_price: number | null;
  market_cap: number | null;
  total_volume: number | null;
  price_change_percentage_24h: number | null;
  last_updated: string | null;
  sparkline_in_7d?: { price: number[] };
};
