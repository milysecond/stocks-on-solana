import type { Metadata } from 'next';
import { comparePath, loadCompareIndex } from '@/lib/compare';
import ShareButtons from '@/components/ShareButtons';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

const BASE = 'https://stocksonsolana.com/compare';
const AMBER = '#ffb000';
const MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export const metadata: Metadata = {
  title: 'Compare tokenized stocks across issuers',
  description:
    'Every stock tokenized on Solana by more than one issuer, compared: price, premium vs the share, liquidity, holders, custody and trade links. xStocks, Ondo, Sunrise, Securitize, PreStocks, Tessera, Superstate and Shift.',
  alternates: { canonical: BASE },
  openGraph: {
    title: 'Compare tokenized stocks across issuers',
    description: 'Side-by-side prices, premiums and liquidity for every issuer wrapping the same stock on Solana.',
    url: BASE,
    siteName: 'Stocks on Solana',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Compare tokenized stocks across issuers',
    description: 'Side-by-side prices, premiums and liquidity for every issuer wrapping the same stock on Solana.',
    site: '@StocksOnSolana',
  },
};

const compact = (n: number) =>
  n > 0 ? `$${Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)}` : '—';

export default async function CompareIndexPage() {
  const rows = await loadCompareIndex();
  return (
    <main style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e8e8e8', padding: '40px 20px 80px', fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <a href="/" style={{ color: '#666', textDecoration: 'none', fontSize: 11, letterSpacing: 2 }}>← SCREENER</a>
        <h1 style={{ fontSize: 28, color: AMBER, margin: '20px 0 8px' }}>Compare across issuers</h1>
        <p style={{ color: '#999', fontSize: 14, maxWidth: 720, lineHeight: 1.5, margin: '0 0 14px' }}>
          {rows.length} underlyings have more than one tokenized version on Solana. Open a name to compare price, premium vs the share, liquidity, holders, custody and trade links.
        </p>
        <ShareButtons url={BASE} title="Compare tokenized stocks across issuers on Solana" />
        <div style={{ overflowX: 'auto', border: '1px solid #1f1f1f', borderRadius: 10, background: '#0f0f0f', marginTop: 20 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr>
                {['UNDERLYING', 'ISSUERS', 'VERSIONS', '24H VOL', 'LIQUIDITY'].map((h, i) => (
                  <th
                    key={h}
                    style={{
                      textAlign: i < 2 ? 'left' : 'right',
                      padding: '10px 12px',
                      fontSize: 10,
                      letterSpacing: 1.5,
                      color: '#777',
                      fontWeight: 600,
                      borderBottom: '1px solid #222',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #161616' }}>
                    <a href={comparePath(r.key)} style={{ color: AMBER, textDecoration: 'none', fontWeight: 700 }}>
                      {r.name}
                    </a>
                    <span style={{ color: '#666', fontFamily: MONO, fontSize: 12, marginLeft: 8 }}>{r.key}</span>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #161616', color: '#bbb', fontSize: 12 }}>
                    {r.issuers.join(' · ')}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #161616', textAlign: 'right', fontFamily: MONO, fontSize: 13 }}>
                    {r.versions}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #161616', textAlign: 'right', fontFamily: MONO, fontSize: 13 }}>
                    {compact(r.volume24h)}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #161616', textAlign: 'right', fontFamily: MONO, fontSize: 13 }}>
                    {compact(r.liquidity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ color: '#666', fontSize: 11, marginTop: 24, lineHeight: 1.6 }}>
          Grouped by underlying ticker. PreStocks and Tessera private-company symbols (e.g. SPACEX, tSpaceX) are mapped to the same company when their on-chain names match. Shift leveraged wrappers appear on the compare page, not in this count. Not investment advice.
        </p>
      </div>
    </main>
  );
}
