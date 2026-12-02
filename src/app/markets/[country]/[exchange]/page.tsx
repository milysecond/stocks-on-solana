import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MarketsShell } from '@/components/MarketsChrome';
import { ExchangeHours, MarketStatusBadge, ViewerClock } from '@/components/MarketSession';
import {
  EXCHANGES,
  formatHm,
  getCountry,
  getExchange,
  tradingDaysLabel,
} from '@/lib/markets';
import { computeCoverage } from '@/lib/markets-coverage';
import { fetchScreenerBundle } from '@/lib/discover-tokens';
import { ALL_TOKENS, getTokenPagePath } from '@/lib/tokens';
import { CoverageChip } from '../../MarketsBoard';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

type Params = { country: string; exchange: string };

export function generateStaticParams() {
  return EXCHANGES.map((ex) => ({ country: ex.countryCode, exchange: ex.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { country, exchange } = await params;
  const ex = getExchange(exchange);
  if (!ex || ex.countryCode !== country.toLowerCase()) return { title: 'Market not found' };
  const title = `${ex.shortName} trading hours — ${ex.city}`;
  const description = `Regular ${ex.shortName} (${ex.mic}) cash session in ${ex.city}: ${ex.hours.regular.map((w) => `${formatHm(w.open)}–${formatHm(w.close)}`).join(', ')} ${ex.timeZone}. Tokenized coverage on Solana and official source.`
  const url = `https://stocksonsolana.com/markets/${ex.countryCode}/${ex.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${ex.shortName} — Markets — Stocks on Solana`,
      description,
      url,
      siteName: 'Stocks on Solana',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${ex.shortName} — Markets — Stocks on Solana`,
      description,
      site: '@StocksOnSolana',
    },
  };
}

export default async function ExchangePage({ params }: { params: Promise<Params> }) {
  const { country, exchange } = await params;
  const ex = getExchange(exchange);
  if (!ex || ex.countryCode !== country.toLowerCase()) notFound();
  const countryInfo = getCountry(ex.countryCode);

  let tokens = ALL_TOKENS;
  try {
    const bundle = await fetchScreenerBundle();
    if (bundle.tokens.length) tokens = bundle.tokens;
  } catch {
    // static fallback
  }
  const cov = computeCoverage(tokens).byExchange[ex.id];

  return (
    <MarketsShell
      title={ex.shortName}
      backHref={`/markets/${ex.countryCode}`}
      backLabel={`← ${countryInfo?.name ?? 'Markets'}`}
      subtitle={
        <>
          {ex.name} · {ex.city}, {ex.countryName} · MIC {ex.mic}
        </>
      }
    >
      <div style={hero}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 14 }}>
          <MarketStatusBadge exchange={ex} />
          <CoverageChip state={cov.state} tokenCount={cov.tokenCount} />
        </div>
        <ViewerClock />
        <div style={{ marginTop: 14 }}>
          <ExchangeHours exchange={ex} />
        </div>
        <p style={{ margin: '14px 0 0', fontSize: 13, color: '#888' }}>
          Trading days: {tradingDaysLabel(ex)}
        </p>
      </div>

      <section style={{ marginBottom: 40 }}>
        <h2 style={h2}>Sessions</h2>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Session</th>
              <th style={th}>Local time</th>
              <th style={th}>Days</th>
            </tr>
          </thead>
          <tbody>
            {ex.hours.pre ? (
              <tr>
                <td style={td}>Pre-open</td>
                <td style={tdMono}>
                  {formatHm(ex.hours.pre.open)}–{formatHm(ex.hours.pre.close)}
                </td>
                <td style={td}>{tradingDaysLabel({ ...ex, hours: { ...ex.hours, days: ex.hours.days } })}</td>
              </tr>
            ) : null}
            {ex.hours.regular.map((w, i) => (
              <tr key={`r-${i}`}>
                <td style={td}>
                  {ex.hours.regular.length > 1
                    ? i === 0
                      ? 'Regular (morning)'
                      : i === ex.hours.regular.length - 1
                        ? 'Regular (afternoon)'
                        : `Regular ${i + 1}`
                    : 'Regular'}
                </td>
                <td style={tdMono}>
                  {formatHm(w.open)}–{formatHm(w.close)}
                </td>
                <td style={td}>{tradingDaysLabel(ex)}</td>
              </tr>
            ))}
            {ex.hours.post ? (
              <tr>
                <td style={td}>After hours / close</td>
                <td style={tdMono}>
                  {formatHm(ex.hours.post.open)}–{formatHm(ex.hours.post.close)}
                </td>
                <td style={td}>{tradingDaysLabel(ex)}</td>
              </tr>
            ) : null}
            {ex.hoursOverrides?.map((ov, i) =>
              ov.regular.map((w, j) => (
                <tr key={`ov-${i}-${j}`}>
                  <td style={td}>Regular (weekday override)</td>
                  <td style={tdMono}>
                    {formatHm(w.open)}–{formatHm(w.close)}
                  </td>
                  <td style={td}>{tradingDaysLabel({ ...ex, hours: ov, hoursOverrides: undefined })}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
        {ex.notes ? (
          <p style={{ fontSize: 13, color: '#777', lineHeight: 1.6, marginTop: 16, maxWidth: 720 }}>{ex.notes}</p>
        ) : null}
        <p style={{ fontSize: 13, marginTop: 12 }}>
          <a
            href={ex.officialSource}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#ffb000', textDecoration: 'none' }}
          >
            Official source ↗
          </a>
          <span style={{ color: '#555' }}> · last verified {ex.lastVerified}</span>
        </p>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={h2}>
          Tokenized coverage
          {cov.tokenCount > 0 ? ` · ${cov.tokenCount}` : ''}
        </h2>
        {cov.state === 'coming-soon' ? (
          <p style={{ fontSize: 14, color: '#888', lineHeight: 1.6 }}>
            Tokenized {ex.shortName} names on Solana are coming soon. Nothing is listed in the screener yet.
          </p>
        ) : cov.tokenCount === 0 ? (
          <p style={{ fontSize: 14, color: '#888', lineHeight: 1.6 }}>
            No tokenized stocks on Solana are currently mapped to {ex.shortName}. Coverage is computed from the
            live token list and confirmed listing venues — we do not guess.
          </p>
        ) : (
          <>
            <p style={{ fontSize: 13, color: '#888', margin: '0 0 14px' }}>
              Issuers: {cov.issuers.join(', ')}
            </p>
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
              {cov.tokens.map((t) => (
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
                      {t.provider.toUpperCase()} · {t.company}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </MarketsShell>
  );
}

const hero: CSSProperties = {
  background: '#111',
  border: '1px solid #1e1e1e',
  borderRadius: 12,
  padding: '20px 18px',
  marginBottom: 40,
};

const h2: CSSProperties = {
  fontSize: 13,
  letterSpacing: 2,
  color: '#ffb000',
  margin: '0 0 14px',
  textTransform: 'uppercase',
};

const table: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 13,
  maxWidth: 640,
};

const th: CSSProperties = {
  textAlign: 'left',
  fontSize: 10,
  letterSpacing: 1.2,
  textTransform: 'uppercase',
  color: '#666',
  borderBottom: '1px solid #1e1e1e',
  padding: '8px 10px 8px 0',
};

const td: CSSProperties = {
  padding: '10px 10px 10px 0',
  borderBottom: '1px solid #161616',
  color: '#ccc',
};

const tdMono: CSSProperties = {
  ...{
    padding: '10px 10px 10px 0',
    borderBottom: '1px solid #161616',
    color: '#ffb000',
    fontFamily: 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace',
    fontVariantNumeric: 'tabular-nums',
  },
};
