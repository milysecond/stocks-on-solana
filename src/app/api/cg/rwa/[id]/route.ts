import { cgGet, cgJson, cgError } from '@/lib/cg';
export const runtime = 'edge';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(id)) return cgError(new Error('bad id'));
  try {
    return cgJson(await cgGet(`/rwas/${id}?tokens=true&tokenized_market_data=true`, 3600), 3600);
  } catch (e) {
    return cgError(e);
  }
}
