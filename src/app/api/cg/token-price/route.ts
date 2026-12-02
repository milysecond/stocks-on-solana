import { cgGet, cgJson, cgError, cgKeyed } from '@/lib/cg';
export const runtime = 'edge';

const Q = 'vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true&include_last_updated_at=true';
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
type Row = { usd?: number; usd_market_cap?: number; usd_24h_vol?: number; usd_24h_change?: number; last_updated_at?: number };

export async function GET(req: Request) {
  const mints = [...new Set((new URL(req.url).searchParams.get('mints') || '').split(',').filter((m) => MINT.test(m)))].slice(0, 30);
  if (!mints.length) return cgError(new Error('no valid mints'));
  const out: Record<string, Row | null> = {};
  let fetchedAt = new Date().toISOString();
  let rateLimited = false;
  try {
    if (cgKeyed()) {
      const env = await cgGet<Record<string, Row>>(`/simple/token_price/solana?contract_addresses=${mints.join(',')}&${Q}`, 300);
      fetchedAt = env.fetchedAt;
      for (const m of mints) out[m] = env.data[m] ?? null;
    } else {
      // Keyless: one address per call, sequential, each cached for 300s. Cap work per request.
      for (const m of mints.slice(0, 5)) {
        try {
          const env = await cgGet<Record<string, Row>>(`/simple/token_price/solana?contract_addresses=${m}&${Q}`, 300);
          out[m] = env.data[m] ?? null;
          fetchedAt = env.fetchedAt;
        } catch (e) {
          out[m] = null;
          if (/429/.test(String(e))) { rateLimited = true; break; }
        }
      }
      for (const m of mints) if (!(m in out)) out[m] = null;
    }
  } catch (e) {
    return cgError(e);
  }
  const r = cgJson({ data: out, source: 'coingecko' as const, fetchedAt }, rateLimited ? 30 : 300);
  return r;
}
