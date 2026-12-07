import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { comparePath, loadCompareGroup, loadCompareIndex, type CompareRow } from '@/lib/compare';
import {
  breadcrumbJsonLd,
  compareFaqJsonLd,
  compareIndexDescription,
  compareIndexTitle,
  compareSeoDescription,
  compareSeoTitle,
} from '@/lib/seo-pages';

import { formatPreStocksChecked } from '@/lib/prestocks';
import { REFERENCE_SOURCE } from '@/lib/premium';
import IssuerBadge from '@/components/IssuerBadge';
import ShareButtons from '@/components/ShareButtons';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

const BASE = 'https://stocksonsolana.com';
const AMBER = '#ffb000';
const MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

interface Props {
  params: Promise<{ ticker?: string[] }>;
}

function slugFrom(params: { ticker?: string[] } | undefined): string | null {
  const parts = params?.ticker ?? [];
  if (!parts.length) return null;
  if (parts.length > 1) return '__invalid__';
  return parts[0];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = slugFrom(await params);
  if (!slug) {
    const title = compareIndexTitle();
    const description = compareIndexDescription();
    return {
      title,
      description,
      alternates: { canonical: `${BASE}/compare` },
      openGraph: {
        title,
        description,
        url: `${BASE}/compare`,
        siteName: 'Stocks on Solana',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        site: '@StocksOnSolana',
      },
    };
  }
  if (slug === '__invalid__') return { title: 'Compare not found' };
  const g = await loadCompareGroup(slug);
  if (!g) return { title: 'Compare not found' };
  const url = `${BASE}${comparePath(g.key)}`;
  const title = compareSeoTitle(g);
  const description = compareSeoDescription(g);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: 'Stocks on Solana', type: 'website' },
    twitter: { card: 'summary_large_image', title, description, site: '@StocksOnSolana' },
  };
}

const usd = (n: number | null) =>
  n == null ? '—' : `$${n.toLocaleString('en-US', { minimumFractionDigits: n < 10 ? 4 : 2, maximumFractionDigits: n < 10 ? 4 : 2 })}`;
const compact = (n: number | null) =>
  n == null ? '—' : `$${Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)}`;
const compactNum = (n: number) =>
  n > 0 ? `$${Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)}` : '—';
const count = (n: number | null) => (n == null ? '—' : n.toLocaleString('en-US'));

function premiumCell(p: number | null) {
  if (p == null) return <span style={{ color: '#555' }}>—</span>;
  const color = Math.abs(p) < 0.5 ? '#bbb' : p > 0 ? '#ff6b6b' : '#4ade80';
  return <span style={{ color }}>{`${p > 0 ? '+' : ''}${p.toFixed(2)}%`}</span>;
}

const th: CSSProperties = {
  textAlign: 'left',
  padding: '10px 12px',
  fontSize: 10,
  letterSpacing: 1.5,
  color: '#777',
  fontWeight: 600,
  borderBottom: '1px solid #222',
  whiteSpace: 'nowrap',
};
const td: CSSProperties = {
  padding: '12px',
  borderBottom: '1px solid #161616',
  fontSize: 13,
  verticalAlign: 'top',
  whiteSpace: 'nowrap',
};
const num: CSSProperties = { ...td, fontFamily: MONO, textAlign: 'right' };

function Table({ rows, leveraged }: { rows: CompareRow[]; leveraged?: boolean }) {
  return (
    <div style={{ overflowX: 'auto', border: '1px solid #1f1f1f', borderRadius: 10, background: '#0f0f0f' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 980 }}>
        <thead>
          <tr>
            <th style={th}>ISSUER</th>
            <th style={th}>TOKEN</th>
            <th style={{ ...th, textAlign: 'right' }}>PRICE</th>
            {!leveraged && <th style={{ ...th, textAlign: 'right' }}>REFERENCE</th>}
            {!leveraged && <th style={{ ...th, textAlign: 'right' }}>PREMIUM</th>}
            <th style={{ ...th, textAlign: 'right' }}>LIQUIDITY</th>
            <th style={{ ...th, textAlign: 'right' }}>24H VOL</th>
            <th style={{ ...th, textAlign: 'right' }}>HOLDERS</th>
            <th style={th}>CUSTODY / STRUCTURE</th>
            <th style={th}>LINKS</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.token.mint}>
              <td style={td}>
                <span style={{ color: AMBER, fontWeight: 700 }}>{r.issuer}</span>{' '}
                <IssuerBadge provider={r.token.provider} name={r.token.name} symbol={r.token.symbol} compact />
              </td>
              <td style={td}>
                <a href={r.links[0].href} style={{ color: '#e8e8e8', textDecoration: 'none', fontWeight: 700 }}>
                  {r.token.symbol}
                </a>
                <div style={{ color: '#555', fontSize: 10, fontFamily: MONO, marginTop: 3 }} title={r.token.mint}>
                  {r.token.mint.slice(0, 4)}…{r.token.mint.slice(-4)}
                </div>
              </td>
              <td style={num}>
                {usd(r.price)}
                {r.priceSource === 'tokens' && <sup style={{ color: '#666' }}>‡</sup>}
              </td>
              {!leveraged && <td style={{ ...num, color: '#999' }}>{usd(r.reference)}</td>}
              {!leveraged && <td style={num}>{premiumCell(r.premiumPct)}</td>}
              <td style={num}>{compact(r.liquidity)}</td>
              <td style={num}>{compact(r.volume24h)}</td>
              <td style={num}>{count(r.holders)}</td>
              <td style={{ ...td, fontSize: 12, color: '#bbb', whiteSpace: 'normal', minWidth: 170 }}>
                {r.custody ? (
                  <>
                    {r.custody.holder}
                    {r.custody.qualifier && <div style={{ color: '#666', fontSize: 10 }}>{r.custody.qualifier}</div>}
                  </>
                ) : r.structure ? (
                  r.structure
                ) : (
                  <span style={{ color: '#555' }}>Not disclosed here</span>
                )}
                {r.privateWrapper && <div style={{ color: '#888', fontSize: 10, marginTop: 3 }}>Private-company wrapper</div>}
                {r.prestocksWarning && (
                  <div style={{ color: '#f3d27a', fontSize: 10, marginTop: 6, lineHeight: 1.45 }}>
                    <div style={{ color: '#ffb000', letterSpacing: 0.6, fontWeight: 700 }}>
                      CONVERSION WARNING · {r.prestocksWarning.status}
                    </div>
                    {r.prestocksWarning.short}
                    <div style={{ color: '#9a8550', marginTop: 2 }}>
                      Source:{' '}
                      <a
                        href={r.prestocksWarning.sourceHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#ffb000' }}
                      >
                        {r.prestocksWarning.sourceLabel}
                      </a>
                      {' '}· Checked {formatPreStocksChecked(r.prestocksWarning.checked)}
                    </div>
                  </div>
                )}
              </td>
              <td style={{ ...td, fontSize: 11 }}>
                {r.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    style={{
                      display: 'inline-block',
                      marginRight: 6,
                      marginBottom: 4,
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: `1px solid ${AMBER}44`,
                      color: AMBER,
                      textDecoration: 'none',
                      letterSpacing: 0.5,
                    }}
                  >
                    {l.label}
                  </a>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function CompareIndex() {
  const rows = await loadCompareIndex();
  const jsonLd = breadcrumbJsonLd([
    { name: 'Stocks on Solana', href: '/' },
    { name: 'Compare tokenized stocks', href: '/compare' },
  ]);
  return (
    <main style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e8e8e8', padding: '40px 20px 80px', fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <a href="/" style={{ color: '#666', textDecoration: 'none', fontSize: 11, letterSpacing: 2 }}>← SCREENER</a>
        <h1 style={{ fontSize: 28, color: AMBER, margin: '20px 0 8px' }}>Compare across issuers</h1>
        <p style={{ color: '#999', fontSize: 14, maxWidth: 720, lineHeight: 1.5, margin: '0 0 14px' }}>
          {rows.length} underlyings have more than one tokenized version on Solana. Open a name to compare price, premium vs the share, liquidity, holders, custody and trade links.
        </p>
        <ShareButtons url={`${BASE}/compare`} title="Compare tokenized stocks across issuers on Solana" />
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
                    {compactNum(r.volume24h)}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #161616', textAlign: 'right', fontFamily: MONO, fontSize: 13 }}>
                    {compactNum(r.liquidity)}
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

async function CompareTicker({ ticker }: { ticker: string }) {
  const g = await loadCompareGroup(ticker);
  if (!g) notFound();
  const url = `${BASE}${comparePath(g.key)}`;
  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Stocks on Solana', href: '/' },
      { name: 'Compare tokenized stocks', href: '/compare' },
      { name: `${g.name} (${g.key})`, href: comparePath(g.key) },
    ]),
    compareFaqJsonLd(g, url),
  ];
  const hasTokensPrice = [...g.rows, ...g.leveraged].some((r) => r.priceSource === 'tokens');
  const hasPrivate = g.rows.some((r) => r.privateWrapper);
  const priced = g.rows.filter((r) => r.premiumPct != null);
  const tightest = priced.length > 1 ? priced.reduce((a, b) => (Math.abs(b.premiumPct!) < Math.abs(a.premiumPct!) ? b : a)) : null;
  const deepest = g.rows.find((r) => r.liquidity != null);

  return (
    <main style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e8e8e8', padding: '40px 20px 80px', fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: 16, fontSize: 11, letterSpacing: 2 }}>
          <a href="/" style={{ color: '#666', textDecoration: 'none' }}>← SCREENER</a>
          <a href="/compare" style={{ color: '#666', textDecoration: 'none' }}>ALL COMPARES</a>
        </div>
        <h1 style={{ fontSize: 28, color: AMBER, margin: '20px 0 6px' }}>
          {g.name} on Solana{' '}
          <span style={{ color: '#666', fontFamily: MONO, fontSize: 18 }}>{g.key}</span>
        </h1>
        <p style={{ color: '#999', fontSize: 14, maxWidth: 780, lineHeight: 1.5, margin: '0 0 14px' }}>
          {g.rows.length} tokenized {g.rows.length === 1 ? 'version' : 'versions'} of {g.name} on Solana across {g.issuers.length}{' '}
          {g.issuers.length === 1 ? 'issuer' : 'issuers'} ({g.issuers.join(', ')}), sorted by liquidity.
          {deepest ? ` Deepest liquidity: ${deepest.token.symbol} (${deepest.issuer}).` : ''}
          {tightest ? ` Closest to the share price: ${tightest.token.symbol} (${tightest.premiumPct! > 0 ? '+' : ''}${tightest.premiumPct!.toFixed(2)}%).` : ''}
        </p>
        <ShareButtons url={url} title={`Every tokenized ${g.key} on Solana, compared`} />

        <div style={{ marginTop: 20 }}>
          <Table rows={g.rows} />
        </div>

        {g.leveraged.length > 0 && (
          <section style={{ marginTop: 32 }}>
            <h2 style={{ fontSize: 13, letterSpacing: 2, color: AMBER, margin: '0 0 6px' }}>LEVERAGED / INVERSE (NOT 1:1)</h2>
            <p style={{ color: '#888', fontSize: 12, margin: '0 0 12px', maxWidth: 760 }}>
              Shift Series Tokens track a daily multiple of {g.key}, not the share itself, so no premium is shown.
            </p>
            <Table rows={g.leveraged} leveraged />
          </section>
        )}

        <div style={{ color: '#666', fontSize: 11, marginTop: 24, lineHeight: 1.7, maxWidth: 900 }}>
          <p style={{ margin: '0 0 6px' }}>
            Premium = (token price / reference − 1) × 100, using each token&apos;s own reference: {REFERENCE_SOURCE}. Outside US trading hours the reference is the last print.
            Price, reference, liquidity and 24h volume from the Jupiter stocks feed. Holders from the Jupiter Tokens API
            {g.holdersOk ? '' : ' (partly unavailable right now)'}.
            {hasTokensPrice ? ' ‡ Price from the Jupiter Tokens API (not in the stocks feed).' : ''}
          </p>
          {hasPrivate && (
            <p style={{ margin: '0 0 6px' }}>
              PreStocks and Tessera wrap private-company exposure and may use a different share basis, so compare their premium to their own reference, not the raw price.
            </p>
          )}
          <p style={{ margin: 0 }}>
            Custody shown only where confirmed (Alpaca Securities for xStocks and Ondo). Fetched {g.fetchedAt}. Not investment advice.
          </p>
        </div>
      </div>
    </main>
  );
}

export default async function ComparePage({ params }: Props) {
  const slug = slugFrom(await params);
  if (slug === '__invalid__') notFound();
  if (!slug) return <CompareIndex />;
  return <CompareTicker ticker={slug} />;
}
