import type { Metadata } from 'next';
import { computePremiums } from '@/lib/premium';
import PremiumTable from '@/components/PremiumTable';
import ShareButtons from '@/components/ShareButtons';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Weekend & holiday premium tracker - tokenized stocks on Solana',
  description: 'Premium or discount of tokenized stocks on Solana vs the share reference, labelled by the underlying session: regular, pre-market, after hours, overnight, weekend and holiday. Prices from the Jupiter stocks feed, with CoinGecko as an extra column.',
  alternates: { canonical: 'https://stocksonsolana.com/premium' },
  openGraph: {
    title: 'Weekend & holiday premium tracker - Stocks on Solana',
    description: 'See tokenized-stock premiums and discounts while the underlying exchange is closed, including weekends and holidays.',
    url: 'https://stocksonsolana.com/premium',
    siteName: 'Stocks on Solana',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Weekend & holiday premium tracker - Stocks on Solana',
    description: 'See tokenized-stock premiums and discounts while the underlying exchange is closed, including weekends and holidays.',
    site: '@StocksOnSolana',
  },
};

export default async function PremiumPage() {
  const r = await computePremiums();
  return (
    <main style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e8e8e8', padding: '40px 20px 80px', fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <a href="/" style={{ color: '#666', textDecoration: 'none', fontSize: 11, letterSpacing: 2 }}>← BACK</a>
        <h1 style={{ fontSize: 26, color: '#ffb000', margin: '20px 0 8px' }}>Weekend &amp; holiday premium tracker</h1>
        <p style={{ color: '#999', fontSize: 14, maxWidth: 780, lineHeight: 1.5 }}>
          Premium % = (token price / share reference − 1) × 100. Token price and share reference come from the Jupiter stocks feed — the same source as the compare pages — so this page still has rows when CoinGecko is rate-limited.
          CoinGecko is kept as an extra column when it is available. Outside the regular cash session the reference is the last print, so the premium reflects after-hours, overnight, weekend or holiday pricing on Solana.
        </p>
        <ShareButtons
          url="https://stocksonsolana.com/premium"
          title="Weekend and holiday premium tracker - tokenized stocks on Solana"
        />

        <section id="sessions" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, margin: '18px 0 16px' }}>
          <SummaryCard label="US session" value={r.summary.us.label} note={r.summary.us.holidayName} />
          <SummaryCard label="LSE session" value={r.summary.lse.label} note={r.summary.lse.holidayName} />
          <SummaryCard label="Closed-market premium" value={String(r.summary.closedPremium)} note={`${r.summary.closedDiscount} at a discount · ${r.summary.closedCount} priced while closed`} />
          <SummaryCard
            label="Biggest premium (closed)"
            value={fmtPct(r.summary.biggestPremium?.premium ?? null)}
            note={r.summary.biggestPremium ? `${r.summary.biggestPremium.symbol} · ${r.summary.biggestPremium.sessionLabel}` : '—'}
          />
          <SummaryCard
            label="Biggest discount (closed)"
            value={fmtPct(r.summary.biggestDiscount?.premium ?? null)}
            note={r.summary.biggestDiscount ? `${r.summary.biggestDiscount.symbol} · ${r.summary.biggestDiscount.sessionLabel}` : '—'}
          />
        </section>
        <p style={{ color: '#777', fontSize: 12, marginTop: -6 }}>
          “Closed” means any session other than Regular. Biggest premium/discount ignore moves beyond ±25%, which are usually stale prints on thin pools; those rows stay in the table.
        </p>

        <p style={{ color: '#777', fontSize: 12 }}>
          Showing {r.rows.length} of {r.eligible} tokens with a Jupiter token price or CoinGecko price and a share reference.
          Skipped {r.skipped.total}: {r.skipped.noReference} no share reference, {r.skipped.noTokenPrice} no token price, {r.skipped.leveraged} leveraged Shift wrappers.
          {r.cgStatus !== 'ok' && ` CoinGecko status: ${r.cgStatus} (rate limits apply; CoinGecko columns may be blank).`}
        </p>
        {r.rows.length ? <PremiumTable rows={r.rows} /> : <p style={{ color: '#ff9', marginTop: 24 }}>No token currently has both an on-chain price and a share reference. Try again shortly.</p>}
        <p style={{ color: '#666', fontSize: 11, marginTop: 24, lineHeight: 1.6 }}>
          Data by <a href="https://www.coingecko.com/en/api" style={{ color: '#8cc63f' }}>Coingecko API</a> (token prices).
          Share reference: {r.referenceSource}. Session labels from the NYSE/Nasdaq and London Stock Exchange holiday and trading-hours calendars.
          Fetched {r.fetchedAt}. Not investment advice.
        </p>
      </div>
    </main>
  );
}

function fmtPct(n: number | null): string {
  if (n == null) return '—';
  return `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
}

function SummaryCard({ label, value, note }: { label: string; value: string; note?: string | null }) {
  return (
    <div style={{ background: '#111', border: '1px solid #222', borderRadius: 10, padding: '12px 14px' }}>
      <div style={{ fontSize: 10, letterSpacing: 1.4, color: '#777', marginBottom: 6 }}>{label.toUpperCase()}</div>
      <div style={{ fontSize: 22, color: '#ffb000', fontWeight: 700 }}>{value}</div>
      {note ? <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>{note}</div> : null}
    </div>
  );
}
