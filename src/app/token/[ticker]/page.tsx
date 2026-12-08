import type { CSSProperties } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ALL_TOKENS,
  getBackpackTradeUrl,
  getJupiterPerpsUrl,
  getJupiterTradeUrl,
  getStonkScreenerUrl,
  getTokenPagePath,
  getXStocksTradeUrl,
} from '@/lib/tokens';
import { getSecuritizeTradeUrl } from '@/lib/securitize';
import { getSunriseTradeUrl } from '@/lib/sunrise';
import { getBybitTradeUrl, getKrakenTradeUrl } from '@/lib/xstocks-exchanges';
import { getPreStocksConversionWarning, getPreStocksUrl } from '@/lib/prestocks';
import { getOneInchSwapUrl, getTokensXyzUrl } from '@/lib/venue-links';
import { resolveToken } from '@/lib/resolve-token';
import {
  breadcrumbJsonLd,
  tokenCanonicalUrl,
  tokenIntro,
  tokenSeoDescription,
  tokenSeoTitle,
} from '@/lib/seo-pages';

import { fetchScreenerPrices } from '@/lib/discover-tokens';
import CoinGeckoPanel from '@/components/CoinGeckoPanel';
import TokenDetailClient from '@/components/TokenDetailClient';
import { getCoinGeckoRef } from '@/lib/coingecko';
import { fetchKaminoEquityReserves, findKaminoReserve } from '@/lib/kamino';
import { comparePath, compareSummaryForToken } from '@/lib/compare';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';
export const dynamicParams = true;
export const revalidate = 0;

interface Props {
  params: Promise<{ ticker: string }>;
  searchParams?: Promise<{ mint?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { ticker } = await params;
  const sp = searchParams ? await searchParams : {};
  const token = await resolveToken(ticker, sp.mint);
  if (!token) return { title: 'Token Not Found' };

  const title = tokenSeoTitle(token);
  const description = tokenSeoDescription(token);
  const url = tokenCanonicalUrl(token);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: 'Stocks on Solana',
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      site: '@StocksOnSolana',
      creator: '@StocksOnSolana',
    },
    alternates: { canonical: url },
    robots: { index: true, follow: true },
  };
}

export default async function TokenPage({ params, searchParams }: Props) {
  const { ticker } = await params;
  const sp = searchParams ? await searchParams : {};
  const token = await resolveToken(ticker, sp.mint);
  if (!token) notFound();

  const slug = token.symbol.toLowerCase();
  const tokenUrl = tokenCanonicalUrl(token);
  const screenerUrl = `/?t=${encodeURIComponent(token.symbol)}&mint=${encodeURIComponent(token.mint)}`;
  const jupUrl = getJupiterTradeUrl(token);
  const perpsUrl = getJupiterPerpsUrl(token);
  const stonkUrl = getStonkScreenerUrl(token);
  const xstocksUrl = getXStocksTradeUrl(token);
  const backpackUrl = getBackpackTradeUrl(token);
  const gecko = getCoinGeckoRef(token.mint);
  const sunriseUrl = getSunriseTradeUrl(token);
  const securitizeUrl = getSecuritizeTradeUrl(token);
  const krakenUrl = getKrakenTradeUrl(token);
  const bybitUrl = getBybitTradeUrl(token);
  const prestocksUrl = getPreStocksUrl(token);
  const tokensXyzUrl = getTokensXyzUrl(token);
  const oneInchUrl = getOneInchSwapUrl(token);
  const prestocksWarning = getPreStocksConversionWarning(token);
  const kamino = findKaminoReserve(await fetchKaminoEquityReserves(), token.mint);
  const underlying =
    token.company || token.symbol.replace(/pre$/i, '').replace(/on$/i, '').replace(/x$/i, '').toUpperCase();
  const compare = await compareSummaryForToken(token);
  const compareUrl =
    compare && compare.versions + compare.leveraged >= 2 ? comparePath(compare.key) : null;
  const compareCount = compare ? compare.versions + compare.leveraged : 0;

  // Live prices for SSR
  let initial = {
    price: null as number | null,
    change24h: null as number | null,
    volume24h: null as number | null,
    liquidity: null as number | null,
    stockPrice: null as number | null,
    stockPriceLocal: null as number | null,
    mcap: null as number | null,
    underlyingMcap: null as number | null,
    icon: `/api/token-icon?mint=${encodeURIComponent(token.mint)}&symbol=${encodeURIComponent(token.symbol)}` as string | null,
  };
  try {
    const prices = await fetchScreenerPrices();
    const row = prices[token.mint];
    if (row) {
      initial = { ...initial, ...row };
    }
  } catch {
    /* keep nulls */
  }

  const related = ALL_TOKENS.filter(
    (t) => t.sector === token.sector && t.symbol !== token.symbol,
  ).slice(0, 8);

  const schemas = [
    breadcrumbJsonLd([
      { name: 'Stocks on Solana', href: '/' },
      ...(token.sector ? [{ name: token.sector, href: `/?sector=${encodeURIComponent(token.sector)}` }] : []),
      { name: `${token.name} (${token.symbol})`, href: tokenUrl },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'FinancialProduct',
      name: `${token.name} (${token.symbol})`,
      alternateName: [token.symbol, underlying],
      description: token.quoteCurrency === 'GBP'
        ? `Tokenized LSE listing of ${token.name} on Solana via xStocks. The on-chain price is USD. The London print is GBP.`
        : `Tokenized version of ${token.name} traded on Solana via ${token.provider}.`,
      url: tokenUrl,
      category: token.sector ?? 'Tokenized Equity',
      brand: { '@type': 'Brand', name: token.provider },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        ...(initial.price != null ? { price: initial.price } : {}),
        availability: 'https://schema.org/InStock',
        url: securitizeUrl || jupUrl,
      },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'blockchain', value: 'Solana' },
        { '@type': 'PropertyValue', name: 'mint', value: token.mint },
        { '@type': 'PropertyValue', name: 'provider', value: token.provider },
        ...(token.venue ? [{ '@type': 'PropertyValue', name: 'exchange', value: token.venue }] : []),
        ...(token.quoteCurrency ? [{ '@type': 'PropertyValue', name: 'listingCurrency', value: token.quoteCurrency }] : []),
      ],
    },
  ];

  const mono: CSSProperties = {
    fontFamily: 'var(--font-sans), "Space Grotesk", system-ui, sans-serif',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />
      <main
        style={{
          ...mono,
          minHeight: '100vh',
          background: '#0a0a0a',
          color: '#e8e8e8',
          padding: '32px 20px 80px',
        }}
      >
        <section style={{ maxWidth: 860, margin: '0 auto 22px' }}>
          <p style={{ fontSize: 15, color: '#c8c8c8', lineHeight: 1.6, margin: 0 }}>
            {tokenIntro(token)}
          </p>
          <p style={{ fontSize: 13, color: '#888', lineHeight: 1.6, margin: '10px 0 0' }}>
            {compareUrl ? (
              <>
                <a href={compareUrl} style={{ color: '#ffb000' }}>
                  Compare {compareCount} tokenized versions of {token.name}
                </a>
                {' · '}
              </>
            ) : null}
            <a href="/compare" style={{ color: '#ffb000' }}>
              All issuer compares
            </a>
            {' · '}
            <a href="/" style={{ color: '#888' }}>
              Live screener
            </a>
          </p>
        </section>
        <TokenDetailClient
          symbol={token.symbol}
          name={token.name}
          mint={token.mint}
          provider={token.provider}
          sector={token.sector}
          company={token.company}
          underlying={underlying}
          quoteCurrency={token.quoteCurrency}
          venue={token.venue}
          jupUrl={jupUrl}
          perpsUrl={perpsUrl}
          stonkUrl={stonkUrl}
          xstocksUrl={xstocksUrl}
          backpackUrl={backpackUrl}
          sunriseUrl={sunriseUrl}
          securitizeUrl={securitizeUrl}
          krakenUrl={krakenUrl}
          bybitUrl={bybitUrl}
          prestocksUrl={prestocksUrl}
          tokensXyzUrl={tokensXyzUrl}
          oneInchUrl={oneInchUrl}
          prestocksWarning={prestocksWarning}
          screenerUrl={screenerUrl}
          compareUrl={compareUrl}
          compareCount={compareCount}
          coingeckoId={gecko.coinId}
          geckoPool={gecko.pool}
          kamino={kamino}
          initial={initial}
        />

        <CoinGeckoPanel mint={token.mint} />

        {related.length > 0 && (
          <section style={{ maxWidth: 860, margin: '40px auto 0' }}>
            <h2
              style={{
                fontSize: 13,
                letterSpacing: 2,
                color: '#ffb000',
                margin: '0 0 12px',
              }}
            >
              RELATED {token.sector?.toUpperCase() || ''} TOKENS
            </h2>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                gap: 8,
              }}
            >
              {related.map((t) => (
                <li key={t.mint}>
                  <a
                    href={getTokenPagePath(t)}
                    style={{
                      display: 'block',
                      padding: '10px 12px',
                      border: '1px solid #1f1f1f',
                      borderRadius: 8,
                      color: '#ccc',
                      textDecoration: 'none',
                      fontSize: 13,
                      background: '#111',
                    }}
                  >
                    <span style={{ color: '#ffb000', fontWeight: 700 }}>{t.symbol}</span>
                    <br />
                    <span style={{ color: '#666', fontSize: 11 }}>{t.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
