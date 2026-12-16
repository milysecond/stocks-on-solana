'use client';

import { EXCHANGE_LABEL, listingExchange } from '@/lib/listing-markets';
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import ShareButtons, { tokenShareText } from '@/components/ShareButtons';
import LoadingOrb from '@/components/LoadingOrb';
import CoinGeckoChart, { coinGeckoCoinUrl } from '@/components/CoinGeckoChart';
import TradingViewChart, { toTradingViewSymbol } from '@/components/TradingViewChart';
import { geckoTerminalPoolEmbed, geckoTerminalPoolUrl, geckoTerminalTokenUrl } from '@/lib/coingecko-urls';
import { ListingHoursLine } from '@/components/MarketHours';
import { formatMoney } from '@/lib/money';
import { LEAP_REFERRAL_URL, getTokenPageUrl } from '@/lib/tokens';
import { formatApy, formatLtv, formatUsd, type KaminoReserve } from '@/lib/kamino';
import { getIssuerCustody } from '@/lib/custody';
import { ISSUER_COLOR, showLeveragedNote } from '@/lib/issuers';
import {
  formatPreStocksChecked,
  type PreStocksConversionWarning,
} from '@/lib/prestocks';
import type { ListingVenue, QuoteCurrency } from '@/lib/tokens';
import { SECURITIZE_STRUCTURE, securitizeHasPublicChart } from '@/lib/securitize';

export type TokenDetailProps = {
  symbol: string;
  name: string;
  mint: string;
  provider: string;
  sector?: string;
  company?: string;
  underlying: string;
  quoteCurrency?: QuoteCurrency;
  venue?: ListingVenue;
  jupUrl: string;
  /** Jupiter Perps market link, only when a live market exists. */
  perpsUrl?: string | null;
  stonkUrl: string;
  xstocksUrl: string | null;
  backpackUrl: string | null;
  sunriseUrl: string | null;
  securitizeUrl: string | null;
  /** Official Kraken Pro xStocks market, only when listed. */
  krakenUrl?: string | null;
  /** Official Bybit xStocks spot market, only when listed. */
  bybitUrl?: string | null;
  /** Official PreStocks product page, only when the slug is on prestocks.com. */
  prestocksUrl?: string | null;
  tokensXyzUrl?: string | null;
  oneInchUrl?: string | null;
  /** Official conversion / redemption warning, only when PreStocks confirmed it. */
  prestocksWarning?: PreStocksConversionWarning | null;
  screenerUrl: string;
  /** Cross-issuer compare page, only when 2+ versions exist. */
  compareUrl?: string | null;
  compareCount?: number;
  /** CoinGecko coin id from the static build map, if listed */
  coingeckoId?: string | null;
  /** Top GeckoTerminal Solana pool from the static build map */
  geckoPool?: string | null;
  /** Live Kamino collateral metrics for this mint, if listed. */
  kamino?: KaminoReserve | null;
  initial?: {
    price: number | null;
    change24h: number | null;
    volume24h: number | null;
    liquidity: number | null;
    stockPrice: number | null;
    stockPriceLocal?: number | null;
    mcap: number | null;
    underlyingMcap: number | null;
    icon?: string | null;
  };
};

const PROVIDER_LOGO: Record<string, string> = {
  Sunrise: '/partners/sunrise.png',
  Backpack: '/partners/backpack.png',
  xStocks: '/partners/xstocks.png',
  Ondo: '/partners/ondo.png',
  PreStocks: '/partners/prestocks.png',
  Securitize: '/partners/securitize.png',
};

const PROVIDER_COLOR: Record<string, string> = {
  Sunrise: '#e44710',
  Backpack: '#e33e3e',
  xStocks: '#00c2ff',
  Ondo: '#6c5ce7',
  PreStocks: '#a855f7',
  Securitize: '#4f8cff',
  ...ISSUER_COLOR,
};

function fmt(n: number | null | undefined, d = 2) {
  if (n == null || Number.isNaN(n)) return '—';
  if (Math.abs(n) >= 1000) return `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  if (Math.abs(n) >= 1) return `$${n.toFixed(d)}`;
  return `$${n.toPrecision(4)}`;
}

function fmtVol(n: number | null | undefined) {
  if (n == null || Number.isNaN(n)) return '—';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function TokenDetailClient(props: TokenDetailProps) {
  const {
    symbol,
    name,
    mint,
    provider,
    sector,
    underlying,
    quoteCurrency,
    venue,
    jupUrl,
    perpsUrl = null,
    stonkUrl,
    xstocksUrl,
    backpackUrl,
    sunriseUrl,
    securitizeUrl = null,
    krakenUrl = null,
    bybitUrl = null,
    prestocksUrl = null,
    tokensXyzUrl = null,
    oneInchUrl = null,
    prestocksWarning = null,
    screenerUrl,
    compareUrl = null,
    compareCount = 0,
    kamino = null,
    initial,
  } = props;

  const [price, setPrice] = useState<number | null>(initial?.price ?? null);
  const [change24h, setChange24h] = useState<number | null>(initial?.change24h ?? null);
  const [volume24h, setVolume24h] = useState<number | null>(initial?.volume24h ?? null);
  const [liquidity, setLiquidity] = useState<number | null>(initial?.liquidity ?? null);
  const [stockPrice, setStockPrice] = useState<number | null>(initial?.stockPrice ?? null);
  const [stockPriceLocal, setStockPriceLocal] = useState<number | null>(initial?.stockPriceLocal ?? null);
  const [mcap, setMcap] = useState<number | null>(initial?.mcap ?? null);
  const [underlyingMcap, setUnderlyingMcap] = useState<number | null>(initial?.underlyingMcap ?? null);
  const [icon, setIcon] = useState<string | null>(initial?.icon ?? null);
  const [copied, setCopied] = useState(false);
  const [priceReady, setPriceReady] = useState(props.provider === 'Securitize' || initial?.price != null);
  const coingeckoId = props.coingeckoId ?? null;
  const geckoPool = props.geckoPool ?? null;
  // TradingView is the fallback when CoinGecko/GeckoTerminal have no listing.
  // Skip names with no reliable public cash chart (e.g. SpaceX / SPCX).
  const tvSymbol =
    underlying && (provider !== 'Securitize' || securitizeHasPublicChart(underlying))
      ? toTradingViewSymbol(underlying, venue)
      : null;
  const hasGecko = !!(coingeckoId || geckoPool);
  const chartTabs = (
    [
      ['coingecko', 'COINGECKO', !!coingeckoId],
      ['pool', 'GECKOTERMINAL', !!geckoPool],
      ['tv', 'TRADINGVIEW', !!tvSymbol && (!hasGecko || provider === 'Securitize')],
      ['dex', 'DEX', hasGecko],
    ] as const
  ).filter(([, , ok]) => ok);
  const [chartSrc, setChartSrc] = useState<'coingecko' | 'pool' | 'tv' | 'dex' | null>(
    coingeckoId ? 'coingecko' : geckoPool ? 'pool' : tvSymbol ? 'tv' : null,
  );

  const providerLogo = PROVIDER_LOGO[provider] || null;
  const providerColor = PROVIDER_COLOR[provider] || '#ffb000';
  const custody = getIssuerCustody(provider);

  // Live refresh from prices API
  useEffect(() => {
    let dead = false;
    const load = async () => {
      try {
        const res = await fetch('/api/prices', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as Record<
          string,
          {
            price: number | null;
            change24h: number | null;
            volume24h: number | null;
            liquidity: number | null;
            stockPrice: number | null;
            stockPriceLocal?: number | null;
            mcap: number | null;
            underlyingMcap: number | null;
          }
        >;
        const row = data[mint];
        if (dead) return;
        setPriceReady(true);
        if (!row) return;
        if (row.price != null) setPrice(row.price);
        if (row.change24h != null) setChange24h(row.change24h);
        if (row.volume24h != null) setVolume24h(row.volume24h);
        if (row.liquidity != null) setLiquidity(row.liquidity);
        if (row.stockPrice != null) setStockPrice(row.stockPrice);
        if (row.stockPriceLocal != null) setStockPriceLocal(row.stockPriceLocal);
        if (row.mcap != null) setMcap(row.mcap);
        if (row.underlyingMcap != null) setUnderlyingMcap(row.underlyingMcap);
      } catch {
        /* ignore */
      }
    };
    load();
    const iv = setInterval(load, 30_000);
    return () => {
      dead = true;
      clearInterval(iv);
    };
  }, [mint]);

  // Company icon via token-icon API (returns image bytes)
  useEffect(() => {
    if (icon) return;
    setIcon(`/api/token-icon?mint=${encodeURIComponent(mint)}&symbol=${encodeURIComponent(symbol)}`);
  }, [mint, symbol, icon]);

  const copyCa = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(mint);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = mint;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  }, [mint]);

  const isUp = change24h == null || change24h >= 0;
  const premium = useMemo(() => {
    if (price == null || stockPrice == null || stockPrice <= 0) return null;
    return ((price - stockPrice) / stockPrice) * 100;
  }, [price, stockPrice]);

  const dexUrl = `https://dexscreener.com/solana/${mint}?embed=1&theme=dark&trades=0&info=0`;
  const geckoLink = coingeckoId
    ? coinGeckoCoinUrl(coingeckoId)
    : geckoPool
      ? geckoTerminalPoolUrl(geckoPool)
      : tvSymbol
        ? `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(tvSymbol)}`
        : geckoTerminalTokenUrl(mint);
  const geckoLinkLabel = coingeckoId
    ? 'Open on CoinGecko ↗'
    : geckoPool
      ? 'Open on GeckoTerminal ↗'
      : tvSymbol
        ? 'Open in TradingView ↗'
        : 'Open on GeckoTerminal ↗';
  const listingMark = quoteCurrency === 'GBP'
    ? (stockPriceLocal != null
        ? formatMoney(stockPriceLocal, 'GBP', 2)
        : stockPrice != null
          ? `${formatMoney(stockPrice, 'USD', 2)} USD equiv`
          : null)
    : (stockPrice != null ? formatMoney(stockPrice, 'USD', 2) : null);

  const solscan = `https://solscan.io/token/${mint}`;
  const companySearch = `https://www.google.com/search?q=${encodeURIComponent(name + ' stock ' + underlying)}`;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      {/* Brand bar */}
      <div
        style={{
          height: 3,
          width: '100%',
          marginBottom: 28,
          borderRadius: 2,
          background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
        }}
      />

      <nav style={{ marginBottom: 28, fontSize: 12, letterSpacing: 1 }}>
        <a href="/" style={{ color: '#ffb000', textDecoration: 'none' }}>
          ← Stocks on Solana
        </a>
        {sector ? (
          <>
            <span style={{ color: '#444', margin: '0 8px' }}>/</span>
            <a href={`/?sector=${encodeURIComponent(sector)}`} style={{ color: '#888', textDecoration: 'none' }}>
              {sector}
            </a>
          </>
        ) : null}
      </nav>

      {/* Header */}
      <div
        style={{
          display: 'flex',
          gap: 18,
          alignItems: 'flex-start',
          marginBottom: 28,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 16,
            overflow: 'hidden',
            background: '#111',
            border: '1px solid #222',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={icon} alt="" width={72} height={72} style={{ objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: 22, fontWeight: 800, color: '#ffb000' }}>
              {underlying.slice(0, 2)}
            </span>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 2,
                color: providerColor,
                border: `1px solid ${providerColor}55`,
                background: `${providerColor}18`,
                borderRadius: 999,
                padding: '5px 10px',
              }}
            >
              {providerLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={providerLogo} alt="" width={14} height={14} style={{ objectFit: 'contain' }} />
              ) : null}
              {provider.toUpperCase()}
            </span>
            {provider === 'Securitize' ? (
              <span style={{ fontSize: 10, color: '#9ab4e8', letterSpacing: 1.2, border: '1px solid #4f8cff44', borderRadius: 999, padding: '5px 10px' }}>
                {SECURITIZE_STRUCTURE}
              </span>
            ) : null}
            {showLeveragedNote(provider, name, symbol) ? (
              <span style={{ fontSize: 10, color: '#7CFF6B', letterSpacing: 1.2, border: '1px solid #7CFF6B44', borderRadius: 999, padding: '5px 10px' }}>
                Leveraged
              </span>
            ) : null}
            {sector ? (
              <span style={{ fontSize: 11, color: '#666', letterSpacing: 2 }}>{sector.toUpperCase()}</span>
            ) : null}
          </div>

          <h1
            style={{
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: 0.5,
              margin: '0 0 6px',
              lineHeight: 1.15,
              background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {name}{' '}
            <span style={{ color: '#e8e8e8', WebkitTextFillColor: '#e8e8e8' }}>({symbol})</span>
          </h1>

          <div style={{ fontSize: 14, color: '#888' }}>
            Company:{' '}
            <a href={companySearch} target="_blank" rel="noopener noreferrer" style={{ color: '#ccc' }}>
              {name} · {quoteCurrency === 'GBP' ? '' : '$'}{underlying}
              {listingExchange(mint) ? ' · ' + EXCHANGE_LABEL[listingExchange(mint)!] : venue === 'LSE' ? ' · LSE' : ''}
            </a>
          </div>
          <ShareButtons
            url={getTokenPageUrl({ symbol, mint })}
            text={tokenShareText(symbol, name)}
            variant="inline"
          />
          {venue === 'LSE' ? (
            <div style={{ marginTop: 10 }}>
              <ListingHoursLine venue="LSE" />
            </div>
          ) : null}
        </div>
      </div>

      {prestocksWarning && (
        <div
          role="status"
          style={{
            marginBottom: 20,
            padding: '14px 16px',
            background: '#1a1400',
            border: '1px solid #ffb00088',
            borderRadius: 12,
            color: '#f3d27a',
            fontSize: 13,
            lineHeight: 1.55,
          }}
        >
          <div style={{ fontSize: 11, letterSpacing: 1.6, color: '#ffb000', fontWeight: 700, marginBottom: 6 }}>
            CONVERSION WARNING · {prestocksWarning.status}
          </div>
          <div>{prestocksWarning.summary}</div>
          <div style={{ marginTop: 8, fontSize: 11, color: '#9a8550' }}>
            Source:{' '}
            <a
              href={prestocksWarning.sourceHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#ffb000' }}
            >
              {prestocksWarning.sourceLabel}
            </a>
            {' '}· Checked {formatPreStocksChecked(prestocksWarning.checked)}
          </div>
        </div>
      )}

      {/* Live price */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'flex-end',
          marginBottom: 20,
          padding: '20px 22px',
          background: '#111',
          border: '1px solid #1e1e1e',
          borderRadius: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 11, color: '#666', letterSpacing: 2, marginBottom: 6 }}>ON-CHAIN PRICE</div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              fontFamily: 'var(--font-mono), "JetBrains Mono", monospace',
              color: '#ffb000',
              lineHeight: 1,
              minHeight: 48,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {price == null ? (priceReady ? '—' : <LoadingOrb state="searching" size={64} />) : fmt(price)}
          </div>
          {provider === 'Securitize' ? (
            <div style={{ fontSize: 11, color: '#888', marginTop: 8, letterSpacing: 0.4, maxWidth: 280, lineHeight: 1.45 }}>
              {price == null
                ? 'No public on-chain mark yet. Price via Securitize — '
                : 'Price via Securitize — '}
              {securitizeUrl ? (
                <a href={securitizeUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#4f8cff' }}>
                  official market ↗
                </a>
              ) : (
                'official market'
              )}
              . Underlying chart below when a public listing exists.
            </div>
          ) : null}
        </div>

        <div
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            background: isUp ? 'rgba(0,200,100,0.12)' : 'rgba(220,60,60,0.12)',
            border: `1px solid ${isUp ? 'rgba(0,200,100,0.35)' : 'rgba(220,60,60,0.35)'}`,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 800,
              fontFamily: 'var(--font-mono), "JetBrains Mono", monospace',
              color: isUp ? '#00c864' : '#dc3c3c',
            }}
          >
            {change24h == null ? '—' : `${change24h >= 0 ? '+' : ''}${change24h.toFixed(2)}%`}
          </span>
          <span style={{ fontSize: 11, color: '#888', marginLeft: 8, letterSpacing: 1 }}>24H</span>
        </div>

        {listingMark != null && (
          <div style={{ marginBottom: 4 }}>
            <div style={{ fontSize: 10, color: '#555', letterSpacing: 1 }}>
              {quoteCurrency === 'GBP' ? 'LSE PRICE (GBP)' : 'STOCK MARK'}
            </div>
            <div style={{ fontSize: 18, fontFamily: 'var(--font-mono), monospace', color: '#ccc' }}>
              {listingMark}
              {premium != null && (
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 13,
                    color: Math.abs(premium) < 0.5 ? '#666' : premium > 0 ? '#00c864' : '#dc3c3c',
                  }}
                  title={quoteCurrency === 'GBP' ? 'On-chain USD versus the USD equivalent of the LSE print' : undefined}
                >
                  ({premium >= 0 ? '+' : ''}
                  {premium.toFixed(2)}%{quoteCurrency === 'GBP' ? ' vs USD' : ''})
                </span>
              )}
            </div>
            {quoteCurrency === 'GBP' && stockPrice != null && (
              <div style={{ fontSize: 11, color: '#777', marginTop: 4 }}>
                USD equivalent {fmt(stockPrice)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 10,
          marginBottom: 20,
        }}
      >
        {[
          ['LIQUIDITY', fmtVol(liquidity)],
          ['24H VOL', fmtVol(volume24h)],
          ['ON-CHAIN MCAP', fmtVol(mcap)],
          ['EQUITY MCAP', fmtVol(underlyingMcap)],
        ].map(([label, val]) => (
          <div
            key={label}
            style={{
              background: '#111',
              border: '1px solid #1e1e1e',
              borderRadius: 12,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, marginBottom: 6 }}>{label}</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                fontFamily: 'var(--font-mono), monospace',
                color: '#e8e8e8',
              }}
            >
              {val}
            </div>
          </div>
        ))}
      </div>

      {/* CA copy */}
      <div
        style={{
          marginBottom: 22,
          padding: '14px 16px',
          background: '#0d0d0d',
          border: '1px solid #222',
          borderRadius: 12,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, marginBottom: 6 }}>CONTRACT ADDRESS (CA)</div>
          <code
            style={{
              fontSize: 13,
              color: '#ffb000',
              wordBreak: 'break-all',
              fontFamily: 'var(--font-mono), monospace',
            }}
          >
            {mint}
          </code>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            onClick={copyCa}
            style={{
              background: copied ? 'rgba(0,200,100,0.15)' : 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)',
              color: copied ? '#00c864' : '#0a0a0a',
              border: copied ? '1px solid rgba(0,200,100,0.4)' : 'none',
              borderRadius: 8,
              padding: '10px 16px',
              fontWeight: 800,
              fontSize: 12,
              letterSpacing: 1,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {copied ? 'COPIED' : 'COPY CA'}
          </button>
          <a
            href={solscan}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '10px 14px',
              borderRadius: 8,
              border: '1px solid #333',
              color: '#aaa',
              textDecoration: 'none',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            SOLSCAN
          </a>
        </div>
      </div>

      {/* Chart — CoinGecko widget · GeckoTerminal pool · TradingView fallback · DEX. Hidden only when none apply. */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <h2 style={{ fontSize: 13, letterSpacing: 2, color: '#ffb000', margin: 0 }}>CHART</h2>
          {chartTabs.length > 1 ? (
            <div style={{ display: 'flex', gap: 6 }}>
              {chartTabs.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChartSrc(key)}
                  style={{
                    background: chartSrc === key ? 'rgba(255,176,0,0.12)' : 'transparent',
                    border: `1px solid ${chartSrc === key ? '#ffb000' : '#333'}`,
                    color: chartSrc === key ? '#ffb000' : '#888',
                    borderRadius: 6,
                    padding: '6px 10px',
                    fontSize: 11,
                    letterSpacing: 1,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontWeight: 700,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {chartSrc ? (
          <div
            style={{
              borderRadius: 14,
              overflow: 'hidden',
              border: '1px solid #1e1e1e',
              background: '#0d0d0d',
              height: 420,
            }}
          >
            {chartSrc === 'coingecko' && coingeckoId ? (
              <CoinGeckoChart coinId={coingeckoId} height={420} />
            ) : chartSrc === 'tv' && tvSymbol ? (
              <TradingViewChart symbol={tvSymbol} height={420} />
            ) : (
              <iframe
                title={`${symbol} on-chain chart`}
                src={chartSrc === 'pool' && geckoPool ? geckoTerminalPoolEmbed(geckoPool) : dexUrl}
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="clipboard-write"
                loading="lazy"
              />
            )}
          </div>
        ) : (
          <div
            style={{
              borderRadius: 14,
              border: '1px dashed #2a2a2a',
              background: '#0d0d0d',
              padding: '22px 18px',
              color: '#888',
              fontSize: 13,
            }}
          >
            No CoinGecko chart for this token yet.{' '}
            <a href={geckoLink} target="_blank" rel="noopener noreferrer" style={{ color: '#ffb000', textDecoration: 'none' }}>
              {geckoLinkLabel}
            </a>
          </div>
        )}
        <div style={{ marginTop: 8, fontSize: 11, color: '#555', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <span>
            {chartSrc === 'coingecko'
              ? `CoinGecko · ${symbol}`
              : chartSrc === 'pool'
                ? 'GeckoTerminal by CoinGecko · on-chain pool'
                : chartSrc === 'tv'
                  ? `TradingView · ${tvSymbol} (underlying)`
                  : chartSrc === 'dex'
                  ? 'DexScreener · on-chain pool'
                  : 'CoinGecko'}
            {' '}· not affiliated
          </span>
          <a href={geckoLink} target="_blank" rel="noopener noreferrer" style={{ color: '#888', textDecoration: 'none' }}>
            {geckoLinkLabel}
          </a>
        </div>
      </div>

      {/* Trade actions — logos only + labels for a11y */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 13, letterSpacing: 2, color: '#ffb000', margin: '0 0 12px' }}>TRADE</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {securitizeUrl && (
            <a href={securitizeUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#4f8cff')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/securitize.png" alt="" width={20} height={20} />
              Securitize
            </a>
          )}
          <a href={jupUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#c7f284')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/partners/jupiter.png" alt="" width={20} height={20} />
            Jupiter
          </a>
          {perpsUrl && (
            <a
              href={perpsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={tradeBtn('#ffb000')}
              title="Leveraged perpetual on Jupiter Perps (Beta). Price exposure only, no shares."
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/jupiter.png" alt="" width={20} height={20} />
              Perps
            </a>
          )}
          <a href={stonkUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#ccff00')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/partners/stonkscreener.png" alt="" width={20} height={20} />
            StonkScreener
          </a>
          {xstocksUrl && (
            <a href={xstocksUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#00c2ff')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/xstocks.png" alt="" width={20} height={20} />
              xStocks
            </a>
          )}
          {krakenUrl && (
            <a href={krakenUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#5741d9')}>
              Trade on Kraken
            </a>
          )}
          {bybitUrl && (
            <a href={bybitUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#f7a600')}>
              Trade on Bybit
            </a>
          )}
          {prestocksUrl && (
            <a href={prestocksUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#a855f7')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/prestocks.png" alt="" width={20} height={20} />
              View on PreStocks
            </a>
          )}
          {backpackUrl && (
            <a href={backpackUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#e33e3e')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/backpack.png" alt="" width={20} height={20} />
              Backpack
            </a>
          )}
          {sunriseUrl && (
            <a href={sunriseUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#e44710')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/partners/sunrise.png" alt="" width={20} height={20} />
              Sunrise
            </a>
          )}
          {oneInchUrl && (
            <a href={oneInchUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#4c82fb')}>
              Swap on 1inch
            </a>
          )}
          {tokensXyzUrl && (
            <a href={tokensXyzUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#9aa4b2')}>
              Open on tokens.xyz
            </a>
          )}
          <a href={LEAP_REFERRAL_URL} target="_blank" rel="noopener sponsored" style={tradeBtn('#fffe95')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/partners/leap.png" alt="" width={20} height={20} style={{ borderRadius: 5 }} />
            Leap
          </a>
          
          <a href={screenerUrl} style={tradeBtn('#ffb000')}>
            Screener
          </a>

          {compareUrl && (
            <a href={compareUrl} style={tradeBtn('#ffb000')}>
              Compare {compareCount} versions
            </a>
          )}
        </div>
      </div>


      {kamino && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 13, letterSpacing: 2, color: '#ffb000', margin: '0 0 12px' }}>KAMINO COLLATERAL</h2>
          <div
            style={{
              border: '1px solid #1e1e1e',
              borderRadius: 14,
              background: '#0d0d0d',
              padding: '18px 18px 16px',
            }}
          >
            <div style={{ fontSize: 13, color: '#aaa', marginBottom: 14, lineHeight: 1.5 }}>
              Use {symbol} as collateral on Kamino&apos;s {kamino.marketName} market. Figures are live from Kamino Lend. Borrowing can be liquidated.
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: 12,
                marginBottom: 16,
              }}
            >
              {[
                ['Max LTV', formatLtv(kamino.maxLtv)],
                ['Borrow APY', formatApy(kamino.borrowApy)],
                ['Supply', formatUsd(kamino.totalSupplyUsd)],
                ['Borrowed', formatUsd(kamino.totalBorrowUsd)],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 10, letterSpacing: 1.5, color: '#888' }}>{label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#e8e8e8', marginTop: 4 }}>{value}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a href={kamino.kaminoUrl} target="_blank" rel="noopener noreferrer" style={tradeBtn('#ffb000')}>
                Use as collateral on Kamino
              </a>
              <a href="/collateral" style={tradeBtn('#888')}>
                All Kamino markets
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Provider + company cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 12,
          marginBottom: 32,
        }}
      >
        <div style={card}>
          <div style={cardLabel}>PROVIDER</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {providerLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={providerLogo} alt="" width={32} height={32} style={{ objectFit: 'contain' }} />
            ) : null}
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: providerColor }}>{provider}</div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>Issuer / venue on Solana</div>
            </div>
          </div>
        </div>
        <div style={card}>
          <div style={cardLabel}>COMPANY</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#e8e8e8' }}>{name}</div>
          <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Underlying ticker <span style={{ color: '#ffb000', fontWeight: 700 }}>${underlying}</span>
            {sector ? ` · ${sector}` : ''}
          </div>
        </div>
        {custody && (
          <div style={card}>
            <div style={cardLabel}>CUSTODY</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#e8e8e8', lineHeight: 1.4 }}>
              Shares held by:{' '}
              <span style={{ color: '#ffb000' }}>{custody.holder}</span>
              {custody.qualifier ? (
                <span style={{ color: '#888', fontWeight: 600, fontSize: 13 }}> ({custody.qualifier})</span>
              ) : null}
            </div>
            {custody.note ? (
              <p style={{ fontSize: 12, color: '#888', lineHeight: 1.55, margin: '10px 0 0' }}>
                {custody.note}{' '}
                {custody.source ? (
                  <a
                    href={custody.source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#ffb000', textDecoration: 'none' }}
                  >
                    {custody.source.label}
                  </a>
                ) : null}
              </p>
            ) : null}
          </div>
        )}
      </div>

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 13, letterSpacing: 2, color: '#ffb000', margin: '0 0 12px' }}>ABOUT</h2>
        <p style={{ fontSize: 14, color: '#aaa', lineHeight: 1.7, margin: 0 }}>
          <strong style={{ color: '#e8e8e8' }}>{symbol}</strong> is a tokenized stock representing{' '}
          <strong style={{ color: '#e8e8e8' }}>{name}</strong> ({underlying}), issued via {provider}
          {provider === 'Securitize'
            ? '. These are security entitlements, backed 1:1 by the underlying share, offered through Securitize Markets (KYC / eligibility required) and settled in USDC on Solana.'
            : ' and tradeable 24/7 on Solana. Compare the on-chain mark with the real-world stock quote above to spot premiums or discounts. Copy the CA to trade in any Solana wallet or DEX.'}
        </p>
      </section>

      <p style={{ fontSize: 11, color: '#444', lineHeight: 1.5 }}>
        Not financial advice. Tokenized stocks involve smart-contract, liquidity, and regulatory risk.
      </p>
    </div>
  );
}

const card: CSSProperties = {
  background: '#111',
  border: '1px solid #1e1e1e',
  borderRadius: 12,
  padding: '16px 18px',
};

const cardLabel: CSSProperties = {
  fontSize: 10,
  color: '#555',
  letterSpacing: 2,
  marginBottom: 10,
};

function tradeBtn(color: string): CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 16px',
    borderRadius: 10,
    border: `1px solid ${color}66`,
    color,
    textDecoration: 'none',
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: 1,
    background: `${color}14`,
  };
}
