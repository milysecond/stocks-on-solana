import { cgGet, cgJson, cgError, CG_CATEGORIES, type CgMarketRow } from '@/lib/cg';
export const runtime = 'edge';

export async function GET(req: Request) {
  const c = new URL(req.url).searchParams.get('category') || 'xstocks-ecosystem';
  if (!(CG_CATEGORIES as readonly string[]).includes(c)) return cgError(new Error('bad category'));
  const page = Math.min(3, Math.max(1, Number(new URL(req.url).searchParams.get('page')) || 1));
  try {
    return cgJson(await cgGet<CgMarketRow[]>(`/coins/markets?vs_currency=usd&category=${c}&order=market_cap_desc&per_page=250&page=${page}&sparkline=true&price_change_percentage=24h`, 300), 300);
  } catch (e) {
    return cgError(e);
  }
}
