import { cgGet, cgJson, cgError } from '@/lib/cg';
export const runtime = 'edge';

const TYPES = new Set(['stock', 'etf', 'commodity', 'bond', 'fund']);
export async function GET(req: Request) {
  const t = new URL(req.url).searchParams.get('asset_type') || 'stock';
  if (!TYPES.has(t)) return cgError(new Error('bad asset_type'));
  try {
    return cgJson(await cgGet(`/rwas/markets?asset_type=${t}`, 3600), 3600);
  } catch (e) {
    return cgError(e);
  }
}
