import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import {
  fetchKaminoEquityReserves,
  formatApy,
  formatLtv,
  formatUsd,
  KAMINO_EQUITIES_URL,
  type KaminoReserve,
} from '@/lib/kamino';
import { getTokenPagePath } from '@/lib/tokens';
import { fetchScreenerBundle } from '@/lib/discover-tokens';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Borrow against stocks - Kamino collateral on Solana',
  description:
    'Tokenized stocks on Solana you can post as collateral on Kamino. Live max LTV, borrow APY, and market size from Kamino Lend.',
  alternates: { canonical: 'https://stocksonsolana.com/collateral' },
  openGraph: {
    title: 'Borrow against stocks - Stocks on Solana',
    description: 'Live Kamino Lend markets for tokenized stock collateral on Solana.',
    url: 'https://stocksonsolana.com/collateral',
    siteName: 'Stocks on Solana',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Borrow against stocks - Stocks on Solana',
    description: 'Live Kamino Lend markets for tokenized stock collateral on Solana.',
    site: '@StocksOnSolana',
  },
};

const page: CSSProperties = {
  minHeight: '100vh',
  background: '#0a0a0a',
  color: '#e8e8e8',
  fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif',
  padding: '48px 24px 80px',
};
const brandBar: CSSProperties = {
  height: 3,
  width: '100%',
  marginBottom: 28,
  background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
  borderRadius: 2,
};
const back: CSSProperties = {
  color: '#666',
  textDecoration: 'none',
  fontSize: 11,
  letterSpacing: 2,
  textTransform: 'uppercase',
};
const h1: CSSProperties = {
  fontSize: 28,
  fontWeight: 700,
  letterSpacing: 1,
  margin: '28px 0 10px',
  background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};
const lead: CSSProperties = { fontSize: 15, color: '#888', lineHeight: 1.6, maxWidth: 640, margin: '0 0 32px' };
const th: CSSProperties = {
  textAlign: 'left',
  fontSize: 10,
  letterSpacing: 1.5,
  color: '#888',
  fontWeight: 600,
  padding: '10px 12px',
  borderBottom: '1px solid #1e1e1e',
  whiteSpace: 'nowrap',
};
const td: CSSProperties = { padding: '12px', borderBottom: '1px solid #141414', fontSize: 13, verticalAlign: 'middle' };
const right: CSSProperties = { ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };
const navLink: CSSProperties = { color: '#666', textDecoration: 'none', fontSize: 11, letterSpacing: 1 };

export default async function CollateralPage() {
  const [rows, bundle] = await Promise.all([
    fetchKaminoEquityReserves(),
    fetchScreenerBundle().catch(() => null),
  ]);
  const byMint = new Map((bundle?.tokens ?? []).map((t) => [t.mint, t]));

  return (
    <main style={page}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={brandBar} />
        <Link href="/" style={back}>
          {'← BACK'}
        </Link>
        <h1 style={h1}>Borrow against stocks</h1>
        <p style={lead}>
          Tokenized stocks you can post as collateral on{' '}
          <a href={KAMINO_EQUITIES_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#ffb000' }}>
            Kamino
          </a>
          . Figures are live from the Kamino Lend API — max loan-to-value, borrow APY, and market size.
          Borrowing can be liquidated. This is not a Kamino product page and is not financial advice.
        </p>

        {!rows ? (
          <p style={{ color: '#888', fontSize: 14 }}>
            Kamino market data is unavailable right now. Check{' '}
            <a href={KAMINO_EQUITIES_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#ffb000' }}>
              kamino.com/borrow
            </a>{' '}
            directly, or try this page again in a minute.
          </p>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid #1e1e1e', borderRadius: 12, background: '#0d0d0d' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
              <thead>
                <tr>
                  <th style={th}>Asset</th>
                  <th style={th}>Market</th>
                  <th style={{ ...th, textAlign: 'right' }}>Max LTV</th>
                  <th style={{ ...th, textAlign: 'right' }}>Borrow APY</th>
                  <th style={{ ...th, textAlign: 'right' }}>Supply</th>
                  <th style={{ ...th, textAlign: 'right' }}>Borrowed</th>
                  <th style={{ ...th, textAlign: 'right' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <ReserveRow key={`${row.market}-${row.mint}`} row={row} token={byMint.get(row.mint)} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer
          style={{
            marginTop: 64,
            paddingTop: 24,
            borderTop: '1px solid #1a1a1a',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            fontSize: 11,
            letterSpacing: 1,
          }}
        >
          <Link href="/exchanges" style={navLink}>EXCHANGES</Link>
          <Link href="/partners" style={navLink}>PARTNERS</Link>
          <Link href="/brand" style={navLink}>BRAND</Link>
        </footer>
      </div>
    </main>
  );
}

function ReserveRow({
  row,
  token,
}: {
  row: KaminoReserve;
  token?: { symbol: string; name: string; mint: string };
}) {
  const href = token ? getTokenPagePath(token) : null;
  const name = token?.name;
  return (
    <tr>
      <td style={td}>
        {href ? (
          <Link href={href} style={{ color: '#e8e8e8', textDecoration: 'none' }}>
            <div style={{ fontWeight: 700, color: '#ffb000' }}>{row.symbol}</div>
            {name ? <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{name}</div> : null}
          </Link>
        ) : (
          <>
            <div style={{ fontWeight: 700 }}>{row.symbol}</div>
            <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>Not in the screener</div>
          </>
        )}
      </td>
      <td style={{ ...td, color: '#aaa' }}>{row.marketName}</td>
      <td style={right}>{formatLtv(row.maxLtv) ?? '—'}</td>
      <td style={right}>{formatApy(row.borrowApy) ?? '—'}</td>
      <td style={right}>{formatUsd(row.totalSupplyUsd) ?? '—'}</td>
      <td style={right}>{formatUsd(row.totalBorrowUsd) ?? '—'}</td>
      <td style={{ ...right, whiteSpace: 'nowrap' }}>
        <a
          href={row.kaminoUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#ffb000', textDecoration: 'none', fontSize: 11, letterSpacing: 1 }}
        >
          KAMINO ↗
        </a>
      </td>
    </tr>
  );
}
