import { NextRequest, NextResponse } from 'next/server';
import { SECURITIZE_BY_MINT } from '@/lib/securitize';

export const runtime = 'edge';

// Locally stored icons (public/icons/{symbol}.png) — served as static files
// These are pre-downloaded at build time, zero latency
function getLocalIconUrl(symbol: string, baseUrl: string): string | null {
  // xStocks symbols end in 'x'
  if (symbol.endsWith('x') || symbol.includes('.Bx')) {
    return `${baseUrl}/icons/${symbol}.png`;
  }
  return null;
}

// Fallback: remote CDN
function getRemoteIconUrl(symbol: string): string | null {
  if (symbol.endsWith('x') || symbol.includes('.Bx')) {
    return `https://xstocks-metadata.backed.fi/logos/tokens/${symbol}.png`;
  }
  return null;
}

function generateSvg(symbol: string): string {
  const letters = symbol.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  const hue = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const bg = `hsl(${hue}, 35%, 14%)`;
  const border = `hsl(${hue}, 50%, 28%)`;
  const color = `hsl(${hue}, 70%, 65%)`;
  const fs = letters.length === 1 ? 14 : 11;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
<rect width="32" height="32" rx="6" fill="${bg}" stroke="${border}" stroke-width="1"/>
<text x="16" y="${16 + fs * 0.35}" text-anchor="middle" dominant-baseline="middle" font-family="monospace" font-weight="700" font-size="${fs}" fill="${color}">${letters}</text>
</svg>`;
}

export async function GET(req: NextRequest) {
  const mint = req.nextUrl.searchParams.get('mint') || '';
  const symbol = req.nextUrl.searchParams.get('symbol') || '??';

  const svgResponse = () => new NextResponse(generateSvg(symbol), {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' },
  });

  if (!mint) return svgResponse();

  // Official Securitize token icons from the public feed
  const securitize = SECURITIZE_BY_MINT.get(mint);
  if (securitize?.icon) {
    try {
      const res = await fetch(securitize.icon, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        const ct = res.headers.get('Content-Type') || 'image/png';
        return new NextResponse(buf, {
          headers: { 'Content-Type': ct, 'Cache-Control': 'public, max-age=604800, immutable' },
        });
      }
    } catch { /* fall through */ }
  }

  // Ondo tokens — CDN: cdn.ondo.finance
  if (mint.endsWith('ondo')) {
    try {
      const url = `https://cdn.ondo.finance/tokens/logos/${symbol.toLowerCase()}_160x160.png`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return new NextResponse(buf, {
          headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800, immutable' },
        });
      }
    } catch { /* fall through */ }
    return svgResponse();
  }

  // PreStocks tokens — CDN: prestocks.com/logos
  if (mint.startsWith('Pre')) {
    try {
      const url = `https://www.prestocks.com/logos/${symbol.toLowerCase()}.png?cachebust=1`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return new NextResponse(buf, {
          headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800, immutable' },
        });
      }
    } catch { /* fall through */ }
    return svgResponse();
  }

  // Try local static file first (fastest — no external fetch)
  const baseUrl = req.nextUrl.origin;
  const localUrl = getLocalIconUrl(symbol, baseUrl);
  if (localUrl) {
    try {
      const res = await fetch(localUrl, { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return new NextResponse(buf, {
          headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=2592000, immutable', // 30 days
          },
        });
      }
    } catch { /* fall through to remote */ }
  }

  // Fallback: remote CDN
  const remoteUrl = getRemoteIconUrl(symbol);
  if (remoteUrl) {
    try {
      const res = await fetch(remoteUrl, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return new NextResponse(buf, {
          headers: {
            'Content-Type': res.headers.get('content-type') || 'image/png',
            'Cache-Control': 'public, max-age=604800, immutable',
          },
        });
      }
    } catch { /* fall through */ }
  }

  // Try Helius DAS for unknown tokens
  try {
    // HELIUS_API_KEY is a server-side Cloudflare secret; falls back to the public-tier RPC endpoint.
    const heliusKey = process.env.HELIUS_API_KEY;
    const rpcUrl = heliusKey
      ? `https://mainnet.helius-rpc.com/?api-key=${heliusKey}`
      : 'https://cassandra-bq5oqs-fast-mainnet.helius-rpc.com/';
    const res = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getAsset', params: { id: mint } }),
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json() as { result?: { content?: { links?: { image?: string } } } };
      const imageUrl = data?.result?.content?.links?.image;
      if (imageUrl && imageUrl.startsWith('http')) {
        const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(3000) });
        if (imgRes.ok) {
          const buf = await imgRes.arrayBuffer();
          return new NextResponse(buf, {
            headers: {
              'Content-Type': imgRes.headers.get('content-type') || 'image/png',
              'Cache-Control': 'public, max-age=604800, immutable',
            },
          });
        }
      }
    }
  } catch { /* fall through */ }

  return svgResponse();
}
