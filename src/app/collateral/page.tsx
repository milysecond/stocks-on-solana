import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { fetchKaminoEquityReserves, KAMINO_EQUITIES_URL } from '@/lib/kamino';
import { fetchScreenerBundle } from '@/lib/discover-tokens';
import CollateralTable from '@/components/CollateralTable';
import ShareButtons from '@/components/ShareButtons';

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
const navLink: CSSProperties = { color: '#666', textDecoration: 'none', fontSize: 11, letterSpacing: 1 };

export default async function CollateralPage() {
  const [rows, bundle] = await Promise.all([
    fetchKaminoEquityReserves(),
    fetchScreenerBundle().catch(() => null),
  ]);
  const tokensByMint = Object.fromEntries(
    (bundle?.tokens ?? []).map((t) => [t.mint, { symbol: t.symbol, name: t.name, mint: t.mint }]),
  );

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
        <ShareButtons
          url="https://stocksonsolana.com/collateral"
          title="Borrow against stocks - Kamino collateral on Solana"
        />

        {!rows ? (
          <p style={{ color: '#888', fontSize: 14 }}>
            Kamino market data is unavailable right now. Check{' '}
            <a href={KAMINO_EQUITIES_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#ffb000' }}>
              kamino.com/borrow
            </a>{' '}
            directly, or try this page again in a minute.
          </p>
        ) : (
          <CollateralTable rows={rows} tokensByMint={tokensByMint} />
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
          <Link href="/markets" style={navLink}>MARKETS</Link>
          <Link href="/exchanges" style={navLink}>EXCHANGES</Link>
          <Link href="/partners" style={navLink}>PARTNERS</Link>
          <Link href="/brand" style={navLink}>BRAND</Link>
        </footer>
      </div>
    </main>
  );
}
