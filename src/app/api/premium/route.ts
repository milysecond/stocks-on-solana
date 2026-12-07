import { computePremiums } from '@/lib/premium';
export const runtime = 'edge';

export async function GET(req: Request) {
  const mint = new URL(req.url).searchParams.get('mint');
  const r = await computePremiums();
  const rows = mint ? r.rows.filter((x) => x.mint === mint) : r.rows;
  return new Response(
    JSON.stringify({ data: { ...r, rows }, source: 'jupiter', coinGecko: r.cgStatus, reference: 'jupiter', attribution: 'Data by Coingecko API', fetchedAt: r.fetchedAt }),
    { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } },
  );
}
