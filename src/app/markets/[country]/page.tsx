import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MarketsShell } from '@/components/MarketsChrome';
import { getCountries, getCountry } from '@/lib/markets';
import { BROKER_PARTNERS, computeCoverage, exchangesForCountry } from '@/lib/markets-coverage';
import { fetchScreenerBundle } from '@/lib/discover-tokens';
import { ALL_TOKENS, getTokenPagePath } from '@/lib/tokens';
import { ExchangeCard, type BoardExchange } from '../MarketsBoard';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

type Params = { country: string };

export function generateStaticParams() {
  return getCountries().map((c) => ({ country: c.code }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { country } = await params;
  const info = getCountry(country);
  if (!info) return { title: 'Market not found' };
  const title = `${info.name} stock exchanges — hours and tokenized coverage`;
  const description = `Regular trading hours for exchanges in ${info.name}, Open/Closed status, and which names already trade as tokenized stocks on Solana.`;
  const url = `https://stocksonsolana.com/markets/${info.code}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${info.name} — Markets — Stocks on Solana`,
      description,
      url,
      siteName: 'Stocks on Solana',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${info.name} — Markets — Stocks on Solana`,
      description,
      site: '@StocksOnSolana',
    },
  };
}

export default async function CountryMarketsPage({ params }: { params: Promise<Params> }) {
  const { country } = await params;
  const info = getCountry(country);
  if (!info) notFound();

  let tokens = ALL_TOKENS;
  try {
    const bundle = await fetchScreenerBundle();
    if (bundle.tokens.length) tokens = bundle.tokens;
  } catch {
    // static fallback
  }
  const coverage = computeCoverage(tokens);
  const countryCov = coverage.byCountry[info.code];
  const exchanges: BoardExchange[] = exchangesForCountry(info.code).map((ex) => {
    const cov = coverage.byExchange[ex.id];
    return { ...ex, coverageState: cov.state, tokenCount: cov.tokenCount, issuers: cov.issuers };
  });

  const listed = exchanges.flatMap((ex) => coverage.byExchange[ex.id].tokens);
  const seen = new Set(listed.map((t) => t.mint));
  const unclassified = (countryCov?.unclassified ?? []).filter((t) => !seen.has(t.mint));
  const brokers = BROKER_PARTNERS.filter((b) => b.countryCodes.includes(info.code));

  return (
    <MarketsShell
      title={info.name}
      backHref="/markets"
      backLabel="← Markets"
      subtitle={
        <>
          {exchanges.length} {exchanges.length === 1 ? 'exchange' : 'exchanges'} in {info.name}.{' '}
          {countryCov && countryCov.tokenCount > 0
            ? `${countryCov.tokenCount} tokenized ${countryCov.tokenCount === 1 ? 'name' : 'names'} on Solana currently map to these listings.`
            : exchanges.some((e) => e.coverageState === 'coming-soon')
              ? 'Tokenized coverage for this market is coming soon.'
              : 'No tokenized names on Solana are mapped to these listings yet.'}
        </>
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 12,
          marginBottom: 48,
        }}
      >
        {exchanges.map((ex) => (
          <ExchangeCard key={ex.id} exchange={ex} />
        ))}
      </div>

      <section style={{ marginBottom: 48 }} aria-labelledby="brokers-heading">
        <h2 id="brokers-heading" style={h2}>
          Brokers offering these tokens
        </h2>
        <div
          style={{
            border: '1px dashed #2a2a2a',
            borderRadius: 12,
            padding: '20px 18px',
            background: '#0d0d0d',
          }}
        >
          <p style={{ margin: 0, fontSize: 13, color: '#888', lineHeight: 1.6 }}>
            Broker access for tokenized stocks in {info.name} is coming soon. This section is reserved
            for a future partner layer (including Alpaca) and is empty in v1.
            {brokers.length > 0
              ? ` ${brokers.length} partner ${brokers.length === 1 ? 'broker is' : 'brokers are'} listed.`
              : null}
          </p>
        </div>
      </section>

      {listed.length > 0 ? (
        <TokenList
          heading={`Tokenized names on ${info.name} exchanges`}
          tokens={listed}
        />
      ) : null}

      {unclassified.length > 0 ? (
        <TokenList
          heading="Other US-listed names (venue not classified)"
          note="These tokens follow the site convention of a US listing, but we have not confirmed NYSE versus Nasdaq, so they are counted here and not on a specific exchange."
          tokens={unclassified}
        />
      ) : null}
    </MarketsShell>
  );
}

function TokenList({
  heading,
  note,
  tokens,
}: {
  heading: string;
  note?: string;
  tokens: { symbol: string; name: string; mint: string; provider: string; company: string }[];
}) {
  const shown = tokens.slice(0, 80);
  return (
    <section style={{ marginBottom: 40 }}>
      <h2 style={h2}>
        {heading} · {tokens.length}
      </h2>
      {note ? <p style={{ fontSize: 13, color: '#666', lineHeight: 1.55, margin: '0 0 14px' }}>{note}</p> : null}
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 8,
        }}
      >
        {shown.map((t) => (
          <li key={t.mint}>
            <Link
              href={getTokenPagePath(t)}
              style={{
                display: 'block',
                padding: '10px 12px',
                background: '#111',
                border: '1px solid #1e1e1e',
                borderRadius: 10,
                textDecoration: 'none',
                color: '#e8e8e8',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>{t.symbol}</div>
              <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{t.name}</div>
              <div style={{ fontSize: 10, color: '#666', marginTop: 4, letterSpacing: 1 }}>
                {t.provider.toUpperCase()}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {tokens.length > shown.length ? (
        <p style={{ fontSize: 12, color: '#666', marginTop: 12 }}>
          Showing {shown.length} of {tokens.length}. Open an exchange page for the full list on that venue.
        </p>
      ) : null}
    </section>
  );
}

const h2: CSSProperties = {
  fontSize: 13,
  letterSpacing: 2,
  color: '#ffb000',
  margin: '0 0 14px',
  textTransform: 'uppercase',
};
