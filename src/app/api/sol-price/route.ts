import { NextResponse } from 'next/server';

export const runtime = 'edge';

const SOL = 'So11111111111111111111111111111111111111112';

/** Server-side proxy for the Jupiter Price API. JUPITER_API_KEY never reaches the browser. */
export async function GET() {
  try {
    const key = process.env.JUPITER_API_KEY;
    const res = await fetch(`https://api.jup.ag/price/v3?ids=${SOL}`, {
      headers: key ? { 'x-api-key': key } : {},
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`jupiter ${res.status}`);
    const d = (await res.json()) as Record<string, { usdPrice?: number }>;
    const usdPrice = d?.[SOL]?.usdPrice ?? null;
    return NextResponse.json(
      { usdPrice, fetchedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=60' } },
    );
  } catch {
    return NextResponse.json({ usdPrice: null }, { status: 502 });
  }
}
