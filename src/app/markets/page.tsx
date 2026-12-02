import type { Metadata } from 'next';
import Link from 'next/link';
import { MarketsShell } from '@/components/MarketsChrome';
import { EXCHANGES, getCountries, REGION_ORDER } from '@/lib/markets';
import { computeCoverage } from '@/lib/markets-coverage';
import { loadMarketTokens } from '@/lib/markets-data';
import { MarketsBoard, type BoardExchange } from './MarketsBoard';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export const metadata: Metadata = {
  title: 'Markets — Stock exchange hours worldwide',
  description:
    'Regular trading hours for major stock exchanges worldwide, with Open/Closed status, your local time, and which markets already have tokenized stocks on Solana.',
  alternates: { canonical: 'https://stocksonsolana.com/markets' },
  openGraph: {
    title: 'Markets — Stocks on Solana',
    description:
      'Cash-equity hours for NYSE, Nasdaq, LSE, HKEX and other major exchanges, plus tokenized-stock coverage on Solana.',
    url: 'https://stocksonsolana.com/markets',
    siteName: 'Stocks on Solana',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Markets — Stocks on Solana',
    description: 'Worldwide stock-exchange hours and tokenized coverage on Solana.',
    site: '@StocksOnSolana',
  },
};

export default async function MarketsPage() {
  const tokens = await loadMarketTokens();
  const coverage = computeCoverage(tokens);
  const countries = getCountries();

  const groups = REGION_ORDER.map((region) => ({
    region,
    countries: countries
      .filter((c) => c.region === region)
      .map((c) => ({
        code: c.code,
        name: c.name,
        exchanges: c.exchanges.map((ex): BoardExchange => {
          const cov = coverage.byExchange[ex.id];
          return {
            ...ex,
            coverageState: cov.state,
            tokenCount: cov.tokenCount,
            issuers: cov.issuers,
          };
        }),
      })),
  })).filter((g) => g.countries.length > 0);

  const covered = EXCHANGES.filter((e) => coverage.byExchange[e.id].state === 'covered').length;

  return (
    <MarketsShell
      title="Markets"
      subtitle={
        <>
          Regular cash-equity sessions at {EXCHANGES.length} major exchanges, with live Open, Lunch and
          Closed badges. {covered} {covered === 1 ? 'exchange already has' : 'exchanges already have'}{' '}
          tokenized names on Solana.{' '}
          <Link href="/exchanges" style={{ color: '#ffb000', textDecoration: 'none' }}>
            Solana trading venues are on Exchanges
          </Link>
          .
        </>
      }
    >
      <MarketsBoard groups={groups} />
    </MarketsShell>
  );
}
