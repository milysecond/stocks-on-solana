import type { Metadata } from 'next';
import { computePremiums } from '@/lib/premium';
import PremiumTable from '@/components/PremiumTable';
import ShareButtons from '@/components/ShareButtons';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Premium / discount tracker - tokenized stocks on Solana',
  description: 'How far each tokenized stock on Solana trades above or below its real share price. xStocks, Ondo and Securitize. Token prices from the CoinGecko API.',
  alternates: { canonical: 'https://stocksonsolana.com/premium' },
  openGraph: {
    title: 'Premium / discount tracker - Stocks on Solana',
    description: 'How far each tokenized stock on Solana trades above or below its real share price.',
    url: 'https://stocksonsolana.com/premium',
    siteName: 'Stocks on Solana',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Premium / discount tracker - Stocks on Solana',
    description: 'How far each tokenized stock on Solana trades above or below its real share price.',
    site: '@StocksOnSolana',
  },
};

export default async function PremiumPage() {
  const r = await computePremiums();
  return (
    <main style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e8e8e8', padding: '40px 20px 80px', fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <a href="/" style={{ color: '#666', textDecoration: 'none', fontSize: 11, letterSpacing: 2 }}>← BACK</a>
        <h1 style={{ fontSize: 26, color: '#ffb000', margin: '20px 0 8px' }}>Premium / discount tracker</h1>
        <p style={{ color: '#999', fontSize: 14, maxWidth: 760, lineHeight: 1.5 }}>
          Premium % = (token price / share reference price − 1) × 100. Token price is from the CoinGecko API; Jupiter&apos;s on-chain price is shown as a second column.
          Outside US trading hours the reference is the last print, so a premium then reflects weekend or after-hours pricing, not a mispricing.
        </p>
        <ShareButtons
          url="https://stocksonsolana.com/premium"
          title="Premium / discount tracker - tokenized stocks on Solana"
        />
        <p style={{ color: '#777', fontSize: 12 }}>
          Showing {r.rows.length} of {r.eligible} tokens. Skipped {r.skipped.total}: {r.skipped.noCoinGeckoId} not on CoinGecko, {r.skipped.noCoinGeckoPrice} no CoinGecko price, {r.skipped.noReference} no share reference, {r.skipped.nonUsd} non-USD listings.
          {r.cgStatus !== 'ok' && ` CoinGecko status: ${r.cgStatus} (rate limits apply; data may be partial).`}
        </p>
        {r.rows.length ? <PremiumTable rows={r.rows} /> : <p style={{ color: '#ff9', marginTop: 24 }}>Reference unavailable: no token currently has both a CoinGecko price and a share reference. Try again shortly.</p>}
        <p style={{ color: '#666', fontSize: 11, marginTop: 24, lineHeight: 1.6 }}>
          Data by <a href="https://www.coingecko.com/en/api" style={{ color: '#8cc63f' }}>Coingecko API</a> (token prices).
          Share reference: {r.referenceSource}. Session labels from Pyth Network equity market hours (reference price: Pyth Network feeds are used for sessions only; Pyth price endpoints now require auth, so a Pyth price reference is planned).
          Fetched {r.fetchedAt}. Not investment advice.
        </p>
      </div>
    </main>
  );
}
