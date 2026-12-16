'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpDown, ArrowUp, ArrowDown, RefreshCw, ExternalLink, Search, X, TrendingUp, TrendingDown, Droplets, BarChart2, ChevronLeft, ChevronRight, Star, LogOut, Shield, FileText, Handshake } from 'lucide-react';
import { ALL_TOKENS, StockToken, getBackpackTradeUrl, getJupiterPerpsUrl, getJupiterTradeUrl, getStonkScreenerUrl, getXStocksPointsUrl, getXStocksTradeUrl, getTokenPagePath, getTokenPageUrl, LEAP_REFERRAL_URL, type QuoteCurrency } from '@/lib/tokens';
import { custodyHolderLine, getIssuerCustody } from '@/lib/custody';
import { getSunriseHomeUrl, getSunriseTradeUrl } from '@/lib/sunrise';
import { ListingHoursLine, MarketStatusItem } from '@/components/MarketHours';
import { formatMoney } from '@/lib/money';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/seo';
import {
  listingExchange,
  listingMarket,
  parseMarketParam,
  type ListingMarket,
} from '@/lib/listing-markets';
import ShareButtons from '@/components/ShareButtons';
import LoadingOrb from '@/components/LoadingOrb';
import CreditStrip from '@/components/CreditStrip';
import IssuerBadge from '@/components/IssuerBadge';
import { ISSUER_COLOR, ISSUER_HOME } from '@/lib/issuers';

interface PriceEntry {
  price: number;
  change24h: number | null;
  volume24h: number | null;
  liquidity: number | null;
  stockPrice: number | null;
  stockPriceLocal?: number | null;
  quoteCurrency?: QuoteCurrency;
  mcap: number | null;
  underlyingMcap?: number | null;
}

interface StockRow extends StockToken {
  price: number | null;
  change24h: number | null;
  volume24h: number | null;
  liquidity: number | null;
  stockPrice: number | null;
  stockPriceLocal: number | null;
  mcap: number | null;
  underlyingMcap: number | null;
  createdAt: number | null;
}

type SortKey = 'name' | 'price' | 'change24h' | 'volume24h' | 'provider' | 'age';
type AgeFilter = '7d' | '30d' | '90d' | '1y' | '1y+' | null;
type SortDir = 'asc' | 'desc';

function fmtChange(n: number | null) {
  if (n === null) return null;
  return { value: `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`, positive: n >= 0 };
}

function fmtVol(n: number | null) {
  if (n === null) return '—';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
}

/** Thin / broken pools print nonsense marks — prefer underlying when unreliable */
const MIN_LIQ_RELIABLE = 1000;
const MAX_MARK_RATIO = 3;

function isReliableMark(row: {
  price: number | null;
  stockPrice: number | null;
  liquidity: number | null;
}): boolean {
  if (row.price === null) return false;
  if ((row.liquidity ?? 0) < MIN_LIQ_RELIABLE) return false;
  if (row.stockPrice != null && row.stockPrice > 0) {
    const r = row.price / row.stockPrice;
    if (r > MAX_MARK_RATIO || r < 1 / MAX_MARK_RATIO) return false;
  }
  return true;
}

/** Display price: on-chain when liquid+sane, else underlying stock mark */
function displayPrice(row: {
  price: number | null;
  stockPrice: number | null;
  stockPriceLocal?: number | null;
  quoteCurrency?: QuoteCurrency;
  liquidity: number | null;
}): { value: number | null; stale: boolean; currency: QuoteCurrency } {
  if (isReliableMark(row)) return { value: row.price, stale: false, currency: 'USD' };
  // LSE listings: fall back to the pound print, not the USD equivalent.
  if (row.quoteCurrency === 'GBP' && row.stockPriceLocal != null) {
    return { value: row.stockPriceLocal, stale: true, currency: 'GBP' };
  }
  if (row.stockPrice != null) return { value: row.stockPrice, stale: true, currency: 'USD' };
  return { value: row.price, stale: (row.liquidity ?? 0) < MIN_LIQ_RELIABLE, currency: 'USD' };
}

function formatShown(shown: { value: number | null; currency: QuoteCurrency }): string {
  if (shown.value == null) return '—';
  const decimals = shown.currency === 'GBP' ? 2 : shown.value > 100 ? 2 : 4;
  return formatMoney(shown.value, shown.currency, decimals);
}

/** Listing-currency mark. GBP rows never present the USD equivalent as if it were the LSE print. */
function underlyingMark(row: StockRow): string | null {
  if (row.quoteCurrency === 'GBP') {
    if (row.stockPriceLocal != null) return formatMoney(row.stockPriceLocal, 'GBP', 2);
    if (row.stockPrice != null) return `${formatMoney(row.stockPrice, 'USD', 2)} USD`;
    return null;
  }
  if (row.stockPrice != null) return formatMoney(row.stockPrice, 'USD', 2);
  return null;
}

/** On-chain USD vs issuer USD reference. Hidden for thin LSE books so a bad pool can't fake a premium. */
function discountPct(row: StockRow): number | null {
  if (row.price == null || row.stockPrice == null || row.stockPrice <= 0) return null;
  if (row.quoteCurrency === 'GBP' && !isReliableMark(row)) return null;
  return ((row.price - row.stockPrice) / row.stockPrice) * 100;
}

/** 24h change only trustworthy on liquid books */
function displayChange(row: {
  change24h: number | null;
  price: number | null;
  stockPrice: number | null;
  liquidity: number | null;
}): number | null {
  if (!isReliableMark(row)) return null;
  return row.change24h;
}

function fmtAge(ts: number | null): string {
  if (ts === null) return '—';
  const now = Date.now() / 1000;
  const diff = now - ts;
  const days = Math.floor(diff / 86400);
  if (days < 1) return '<1d';
  if (days < 30) return `${days}d`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo`;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (remMonths === 0) return `${years}y`;
  return `${years}y ${remMonths}mo`;
}

function fmtAgeDate(ts: number | null): string {
  if (ts === null) return '—';
  const d = new Date(ts * 1000);
  const now = Date.now() / 1000;
  const months = Math.floor((now - ts) / (30 * 86400));
  const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  if (months < 1) return `${dateStr} (< 1 month)`;
  if (months < 12) return `${dateStr} (${months} month${months !== 1 ? 's' : ''})`;
  const years = Math.floor(months / 12);
  const remM = months % 12;
  const rel = remM > 0 ? `${years}y ${remM}mo` : `${years}y`;
  return `${dateStr} (${rel})`;
}

function isNewToken(ts: number | null): boolean {
  if (ts === null) return false;
  return (Date.now() / 1000 - ts) < 7 * 86400;
}

function TokenIcon({ symbol, mint, size = 28 }: { symbol: string; mint: string; size?: number }) {
  const [step, setStep] = useState(0);
  const letters = symbol.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  const hue = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const sources = [
    symbol.endsWith('x') || symbol.includes('.Bx') ? `/icons/${symbol}.png` : null,
    `/api/token-icon?mint=${encodeURIComponent(mint)}&symbol=${encodeURIComponent(symbol)}`,
  ].filter((src): src is string => Boolean(src));
  const imgSrc = sources[step];

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={symbol}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        style={{ borderRadius: 6, flexShrink: 0, background: '#1a1a1a' }}
        onError={() => setStep((s) => s + 1)}
      />
    );
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: 6,
      background: `hsl(${hue}, 35%, 14%)`,
      border: `1px solid hsl(${hue}, 50%, 28%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, color: `hsl(${hue}, 70%, 65%)`,
      fontWeight: 700, flexShrink: 0, letterSpacing: -0.5,
    }}>
      {letters}
    </div>
  );
}

function ShareBar({ symbol, name, price, change, mint }: { symbol: string; name: string; price: number | null; change: number | null; mint?: string }) {
  const [copied, setCopied] = useState(false);
  const url = getTokenPageUrl({ symbol, mint });
  const text = `${name} (${symbol})${price !== null ? ` — $${price.toFixed(2)}` : ''}${change !== null ? ` ${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}%` : ''} on Stocks on Solana @StocksOnSolana`;

  const copy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const shares = [
    {
      label: 'X',
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>,
    },
    {
      label: 'Telegram',
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>,
    },
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>,
    },
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>,
    },
    {
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
    },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 16px 4px' }}>
      <span style={{ fontSize: 8, letterSpacing: 2, color: 'var(--text-dim)', marginRight: 4 }}>SHARE</span>
      {shares.map(s => (
        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" title={s.label}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 4, border: '1px solid #2a2a2a', color: 'var(--text-dim)', textDecoration: 'none', transition: 'border-color 0.15s, color 0.15s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--amber)'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--amber)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = '#2a2a2a'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-dim)'; }}
        >{s.icon}</a>
      ))}
      <button onClick={copy} title="Copy link"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 4, border: `1px solid ${copied ? 'var(--amber)' : '#2a2a2a'}`, color: copied ? 'var(--amber)' : 'var(--text-dim)', background: 'none', cursor: 'pointer', transition: 'all 0.15s' }}>
        {copied
          ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
          : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        }
      </button>
    </div>
  );
}

function TokenModal({ row, onClose, onPrev, onNext, index, total, starred, toggleStar }: {
  row: StockRow;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  index: number;
  total: number;
  starred: Set<string>;
  toggleStar: (mint: string) => void;
}) {
  const shown = displayPrice(row);
  const change = fmtChange(displayChange(row));
  const disc = discountPct(row);
  const mark = underlyingMark(row);
  const custody = getIssuerCustody(row.provider);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose, onPrev, onNext]);

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="token-modal">
        {/* Header */}
        <div className="tm-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <TokenIcon symbol={row.symbol} mint={row.mint} size={44} />
            <div>
              <div className="tm-name">{row.name}</div>
              <div className="tm-symbol">{row.symbol}{listingTag(row)} <IssuerBadge provider={row.provider} name={row.name} symbol={row.symbol} /></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              className={`star-btn star-btn-lg ${starred.has(row.mint) ? 'starred' : ''}`}
              onClick={() => toggleStar(row.mint)}
              aria-label={starred.has(row.mint) ? 'Unstar' : 'Star'}
            >
              <Star size={16} />
            </button>
            <a href={getTokenPagePath(row)} className="tm-fullpage" title="Open the full token page">FULL PAGE →</a>
            <button className="tm-close" onClick={onClose}><X size={16} /></button>
          </div>
        </div>

        {row.venue === 'LSE' ? (
          <div style={{ margin: '-6px 0 14px' }}>
            <ListingHoursLine venue="LSE" />
          </div>
        ) : null}

        {/* Price hero */}
        <div className="tm-price-row">
          <div className="tm-price" title={shown.stale ? 'Thin book — showing underlying stock mark' : undefined}>
            {shown.value !== null ? formatShown(shown) : '—'}
            {shown.stale ? <span style={{ fontSize: 11, color: 'var(--text-dim)', marginLeft: 8, letterSpacing: 1 }}>{shown.currency === 'GBP' ? 'LSE' : 'STOCK'}</span> : null}
          </div>
          {change && (
            <span className={`tm-change ${change.positive ? 'pos' : 'neg'}`}>
              {change.positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {change.value}
            </span>
          )}
        </div>

        {/* Stats grid */}
        <div className="tm-stats">
          <div className="tm-stat">
            <div className="tm-stat-label">{row.quoteCurrency === 'GBP' ? 'LSE PRICE (GBP)' : 'REAL STOCK PRICE'}</div>
            <div className="tm-stat-value">{mark ?? '—'}</div>
            {row.quoteCurrency === 'GBP' && row.stockPrice != null && (
              <div style={{ fontSize: 9, color: 'var(--text-dim)', marginTop: 4 }}>
                USD equiv {formatMoney(row.stockPrice, 'USD', 2)}
              </div>
            )}
          </div>
          <div className="tm-stat">
            <div className="tm-stat-label">DISCOUNT/PREMIUM</div>
            <div className="tm-stat-value" style={{
              color: disc === null ? 'var(--text-dim)'
                : Math.abs(disc) < 0.5 ? 'var(--text-dim)'
                : disc > 0 ? 'var(--green)' : 'var(--red)'
            }}>
              {disc !== null ? `${disc >= 0 ? '+' : ''}${disc.toFixed(2)}%` : '—'}
            </div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-label"><Droplets size={10} /> LIQUIDITY</div>
            <div className="tm-stat-value">{fmtVol(row.liquidity)}</div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-label"><BarChart2 size={10} /> 24H VOLUME</div>
            <div className="tm-stat-value">{fmtVol(row.volume24h)}</div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-label">SECTOR</div>
            <div className="tm-stat-value">{row.sector || '—'}</div>
          </div>
          <div className="tm-stat">
            <div className="tm-stat-label">MARKET CAP</div>
            <div className="tm-stat-value">{isReliableMark(row) ? fmtVol(row.mcap) : '—'}</div>
          </div>
          <div className="tm-stat" style={{ gridColumn: '1 / -1' }}>
            <div className="tm-stat-label">TOKEN AGE</div>
            <div className="tm-stat-value" style={{ fontSize: 12, color: isNewToken(row.createdAt) ? 'var(--amber)' : 'var(--text)' }}>
              {fmtAgeDate(row.createdAt)}
              {isNewToken(row.createdAt) && <span style={{ marginLeft: 8, fontSize: 9, letterSpacing: 2, background: 'rgba(255,153,0,0.15)', border: '1px solid rgba(255,153,0,0.4)', borderRadius: 3, padding: '1px 5px', color: 'var(--amber)' }}>NEW</span>}
            </div>
          </div>
        </div>

        {/* Mint address */}
        <div className="tm-mint">
          <span className="tm-mint-label">MINT</span>
          <span className="tm-mint-addr">{row.mint.slice(0, 8)}…{row.mint.slice(-8)}</span>
        </div>
        {custody && (
          <div className="tm-custody">
            <span className="tm-mint-label">CUSTODY</span>
            <span className="tm-custody-text">{custodyHolderLine(custody)}</span>
            {custody.source && (
              <a
                href={custody.source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="tm-custody-source"
              >
                {custody.source.label}
              </a>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="tm-actions">
          <a
            href={getJupiterTradeUrl(row)}
            target="_blank"
            rel="noopener noreferrer"
            className="tm-buy-btn tm-buy-btn-icon"
            title="Trade on Jupiter"
            aria-label="Trade on Jupiter"
          >
            <img src="/partners/jupiter.png" alt="" className="partner-logo" />
          </a>
          {getJupiterPerpsUrl(row) && (
            <a
              href={getJupiterPerpsUrl(row)!}
              target="_blank"
              rel="noopener noreferrer"
              className="tm-buy-btn tm-buy-btn-perps"
              title="Leveraged perp on Jupiter Perps (Beta)"
              aria-label="Trade perps on Jupiter"
            >
              PERPS
            </a>
          )}
          <a
            href={getStonkScreenerUrl(row)}
            target="_blank"
            rel="noopener noreferrer"
            className="tm-buy-btn tm-buy-btn-stonk tm-buy-btn-icon"
            title="Open on StonkScreener"
            aria-label="Open on StonkScreener"
          >
            <img src="/partners/stonkscreener.png" alt="" className="partner-logo" />
          </a>
          {row.provider === 'xStocks' && (
            <a
              href={getXStocksTradeUrl(row) || getXStocksPointsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="tm-buy-btn tm-buy-btn-secondary tm-buy-btn-icon"
              title="Trade on xStocks"
              aria-label="Trade on xStocks"
            >
              <img src="/partners/xstocks.png" alt="" className="partner-logo" />
            </a>
          )}
          {getBackpackTradeUrl(row) && (
            <a
              href={getBackpackTradeUrl(row)!}
              target="_blank"
              rel="noopener noreferrer"
              className="tm-buy-btn tm-buy-btn-backpack tm-buy-btn-icon"
              title="Trade on Backpack"
              aria-label="Trade on Backpack"
            >
              <img src="/partners/backpack.png" alt="" className="partner-logo" />
            </a>
          )}
          {getSunriseTradeUrl(row) && (
            <a
              href={getSunriseTradeUrl(row)!}
              target="_blank"
              rel="noopener noreferrer"
              className="tm-buy-btn tm-buy-btn-sunrise tm-buy-btn-icon"
              title="Trade on Sunrise"
              aria-label="Trade on Sunrise"
            >
              <img src="/partners/sunrise.png" alt="" className="partner-logo" />
            </a>
          )}
          <a
            href={LEAP_REFERRAL_URL}
            target="_blank"
            rel="noopener sponsored"
            className="tm-buy-btn tm-buy-btn-leap tm-buy-btn-icon"
            title="Trade on Leap"
            aria-label="Trade on Leap"
          >
            <img src="/partners/leap.png" alt="" className="partner-logo" />
          </a>
        </div>

        {/* Share */}
        <ShareBar symbol={row.symbol} name={row.name} price={row.price} change={row.change24h} mint={row.mint} />

        {/* Nav */}
        <div className="tm-nav">
          <button className="tm-nav-btn" onClick={onPrev} aria-label="Previous">
            <ChevronLeft size={22} />
            <span>PREV</span>
          </button>
          <span className="tm-nav-count">{index + 1} / {total}</span>
          <button className="tm-nav-btn" onClick={onNext} aria-label="Next">
            <span>NEXT</span>
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Row/card click → token page. Inner links and buttons handle themselves. */
function useOpenTokenPage() {
  const router = useRouter();
  return useCallback((e: React.MouseEvent, row: StockRow) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input, label')) return;
    const href = getTokenPagePath(row);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) {
      window.open(href, '_blank', 'noopener');
      return;
    }
    router.push(href);
  }, [router]);
}

function DesktopTable({ sorted, SortIcon, toggleSort, starred, toggleStar }: {
  sorted: StockRow[];
  SortIcon: ({ col }: { col: SortKey }) => React.ReactElement;
  toggleSort: (k: SortKey) => void;
  starred: Set<string>;
  toggleStar: (mint: string) => void;
}) {
  const openTokenPage = useOpenTokenPage();
  return (
    <div className="desktop-table">
      <table>
        <thead>
          <tr>
            <th onClick={() => toggleSort('name')} style={{ paddingLeft: 14 }}>
              <span className="th-inner">ASSET <SortIcon col="name" /></span>
            </th>
            <th onClick={() => toggleSort('price')}>
              <span className="th-inner">PRICE <SortIcon col="price" /></span>
            </th>
            <th onClick={() => toggleSort('change24h')}>
              <span className="th-inner">24H <SortIcon col="change24h" /></span>
            </th>
            <th>MARK</th>
            <th onClick={() => toggleSort('volume24h')}>
              <span className="th-inner">LIQUIDITY <SortIcon col="volume24h" /></span>
            </th>
            <th onClick={() => toggleSort('age')}>
              <span className="th-inner">AGE <SortIcon col="age" /></span>
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => {
            const shown = displayPrice(row);
            const change = fmtChange(displayChange(row));
            return (
              <tr
                key={row.mint}
                className={`token-row${i % 2 !== 0 ? ' even' : ''}`}
                onClick={e => openTokenPage(e, row)}
                style={{ contentVisibility: 'auto', containIntrinsicSize: '0 46px' } as React.CSSProperties}
              >
                <td style={{ paddingLeft: 14 }}>
                  <Link href={getTokenPagePath(row)} prefetch={false} className="name-cell token-link" title={`${row.name} (${row.symbol}) token page`}>
                    <TokenIcon symbol={row.symbol} mint={row.mint} size={26} />
                    <div>
                      <div className="token-name">{row.name}</div>
                      <div className="token-symbol">{row.symbol}{listingTag(row)} <IssuerBadge provider={row.provider} name={row.name} symbol={row.symbol} compact /></div>
                    </div>
                  </Link>
                </td>
                <td className="text-right price-val">
                  {shown.value !== null ? (
                    <span title={shown.stale ? (shown.currency === 'GBP' ? 'Thin book — LSE price in pounds' : 'Thin book — underlying stock mark') : undefined} style={shown.stale ? { color: 'var(--text-dim)' } : undefined}>
                      {formatShown(shown)}{shown.stale ? ' *' : ''}
                    </span>
                  ) : <span className="loading-cell" />}
                </td>
                <td className="text-right">
                  {change
                    ? <span className={change.positive ? 'change-pos' : 'change-neg'}>{change.value}</span>
                    : <span className="loading-cell" />}
                </td>
                <td className="text-right">
                  {(() => {
                    const disc = discountPct(row);
                    const mark = underlyingMark(row);
                    if (disc == null && mark == null) return <span className="loading-cell" />;
                    const color = disc == null || Math.abs(disc) < 0.5 ? 'var(--text-dim)' : disc > 0 ? 'var(--green)' : 'var(--red)';
                    return <span style={{ color, fontSize: 11 }} title={row.quoteCurrency === 'GBP' ? 'Percent is on-chain USD vs the USD equivalent of the LSE print' : undefined}>
                      {disc != null ? `${disc >= 0 ? '+' : ''}${disc.toFixed(2)}%` : '—'}
                      {mark ? <div style={{ fontSize: 9, color: 'var(--text-dim)' }}>{mark}</div> : null}
                    </span>;
                  })()}
                </td>
                <td className="text-right dim">
                  {row.liquidity !== null ? fmtVol(row.liquidity) : <span className="loading-cell" />}
                </td>
                <td className="text-right" style={{ color: 'var(--text-dim)', fontSize: 11, whiteSpace: 'nowrap' }}>
                  {row.createdAt !== null ? (
                    <span style={isNewToken(row.createdAt) ? { color: 'var(--amber)', textShadow: '0 0 8px rgba(255,153,0,0.4)' } : {}}>
                      {isNewToken(row.createdAt) && <span style={{ fontSize: 8, letterSpacing: 1.5, background: 'rgba(255,153,0,0.15)', border: '1px solid rgba(255,153,0,0.4)', borderRadius: 2, padding: '1px 4px', marginRight: 4, color: 'var(--amber)', verticalAlign: 'middle' }}>NEW</span>}
                      {fmtAge(row.createdAt)}
                    </span>
                  ) : <span className="loading-cell" style={{ width: 32 }} />}
                </td>
                <td onClick={e => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', gap: 6, paddingRight: 8 }}>
                  <button
                    className={`star-btn ${starred.has(row.mint) ? 'starred' : ''}`}
                    onClick={() => toggleStar(row.mint)}
                    aria-label={starred.has(row.mint) ? 'Unstar' : 'Star'}
                  >
                    <Star size={12} />
                  </button>
                  <a
                    href={getJupiterTradeUrl(row)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="buy-btn buy-btn-jup buy-btn-icon"
                    title="Trade on Jupiter"
                    aria-label="Trade on Jupiter"
                  >
                    <img src="/partners/jupiter.png" alt="" className="partner-logo" />
                  </a>
                  {getJupiterPerpsUrl(row) && (
                    <a
                      href={getJupiterPerpsUrl(row)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-btn buy-btn-perps"
                      title="Leveraged perp on Jupiter Perps (Beta)"
                      aria-label="Trade perps on Jupiter"
                    >
                      PERPS
                    </a>
                  )}
                  <a
                    href={getStonkScreenerUrl(row)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="buy-btn buy-btn-stonk buy-btn-icon"
                    title="Open on StonkScreener"
                    aria-label="Open on StonkScreener"
                  >
                    <img src="/partners/stonkscreener.png" alt="" className="partner-logo" />
                  </a>
                  {row.provider === 'xStocks' && (
                    <a
                      href={getXStocksTradeUrl(row) || getXStocksPointsUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-btn buy-btn-xstocks buy-btn-icon"
                      title="Trade on xStocks"
                      aria-label="Trade on xStocks"
                    >
                      <img src="/partners/xstocks.png" alt="" className="partner-logo" />
                    </a>
                  )}
                  {getBackpackTradeUrl(row) && (
                    <a
                      href={getBackpackTradeUrl(row)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-btn buy-btn-backpack buy-btn-icon"
                      title="Trade on Backpack"
                      aria-label="Trade on Backpack"
                    >
                      <img src="/partners/backpack.png" alt="" className="partner-logo" />
                    </a>
                  )}
                  {getSunriseTradeUrl(row) && (
                    <a
                      href={getSunriseTradeUrl(row)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-btn buy-btn-sunrise buy-btn-icon"
                      title="Trade on Sunrise"
                      aria-label="Trade on Sunrise"
                    >
                      <img src="/partners/sunrise.png" alt="" className="partner-logo" />
                    </a>
                  )}
                  <a
                    href={LEAP_REFERRAL_URL}
                    target="_blank"
                    rel="noopener sponsored"
                    className="buy-btn buy-btn-leap buy-btn-icon"
                    title="Trade on Leap"
                    aria-label="Trade on Leap"
                  >
                    <img src="/partners/leap.png" alt="" className="partner-logo" />
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * URL params read after mount instead of useSearchParams, so the screener
 * (and its token links) prerenders into the HTML rather than bailing out to
 * client-only rendering.
 */
function useClientSearchParams(): URLSearchParams {
  const [params, setParams] = useState<URLSearchParams>(() => new URLSearchParams());
  useEffect(() => {
    const sync = () => setParams(new URLSearchParams(window.location.search));
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return params;
}

/** " · HKEX" / " · Xetra" for non-US listings; keeps the existing " · LSE" tag. */
function listingTag(row: { mint: string; venue?: string }): string {
  const ex = listingExchange(row.mint);
  if (ex) return ' · ' + (ex === 'XETRA' ? 'Xetra' : ex);
  return row.venue === 'LSE' ? ' · LSE' : '';
}

const MARKET_PILLS: [ListingMarket | null, string][] = [
  [null, 'ALL'],
  ['us', 'US'],
  ['hkex', 'HKEX'],
  ['europe', 'EUROPE'],
  ['korea', 'KOREA'],
];

function HomeInner() {
  const searchParams = useClientSearchParams();

  const [rows, setRows] = useState<StockRow[]>(() =>
    ALL_TOKENS.filter(t => t.mint).map(t => ({
      ...t,
      price: null,
      change24h: null,
      volume24h: null,
      liquidity: null,
      stockPrice: null,
      stockPriceLocal: null,
      mcap: null,
      underlyingMcap: null,
      createdAt: null,
    }))
  );
  const [sortKey, setSortKey] = useState<SortKey>('volume24h');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  /** Hide illiquid ghosts when sorting by 24h % (thin books print nonsense marks) */
  const MIN_LIQ_FOR_CHG = 1000;
  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState<string | null>(null);
  const [ageFilter, setAgeFilter] = useState<AgeFilter>(null);
  /** Exchange / region filter (?exchange=hkex). null = all markets. */
  const [marketFilter, setMarketFilter] = useState<ListingMarket | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedToken, setSelectedToken] = useState<StockRow | null>(null);
  const openTokenPage = useOpenTokenPage();
  const openToken = (row: StockRow | null) => {
    setSelectedToken(row);
    if (row) {
      window.history.pushState({ sosModal: row.symbol }, '', getTokenPagePath(row));
      return;
    }
    // Close modal → home (preserve search q=)
    const url = new URL(window.location.href);
    if (url.pathname.startsWith('/token/')) {
      url.pathname = '/';
    }
    url.searchParams.delete('t');
    window.history.pushState({}, '', url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : ''));
  };
  const [solPrice, setSolPrice] = useState<number | null>(null);
  const [tickerScrolling, setTickerScrolling] = useState(false);
  const statusBarRef = React.useRef<HTMLDivElement>(null);
  const statusInnerRef = React.useRef<HTMLDivElement>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPartners, setShowPartners] = useState(false);
  const [welcomeCountdown, setWelcomeCountdown] = useState(8);
  const [showSignIn, setShowSignIn] = useState(false);
  const [signInEmail, setSignInEmail] = useState('');
  const [signInStatus, setSignInStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [starred, setStarred] = useState<Set<string>>(new Set());

  // Load session + stars on mount
  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => { if (d.user) setUser(d.user); });
    // Handle magic link redirect
    const params = new URLSearchParams(window.location.search);
    if (params.get('auth') === 'success') {
      window.history.replaceState({}, '', '/');
      fetch('/api/auth/me').then(r => r.json()).then(d => { if (d.user) setUser(d.user); });
    }
    try {
      const saved = localStorage.getItem('sos-starred');
      if (saved) setStarred(new Set(JSON.parse(saved)));
    } catch { /* */ }
    // Show welcome modal for first-time visitors
    try {
      if (!localStorage.getItem('sos-welcomed')) {
        setShowWelcome(true);
      }
    } catch { /* */ }
  }, []);

  // Auto-close welcome modal after 8 seconds
  useEffect(() => {
    if (!showWelcome) return;
    setWelcomeCountdown(8);
    const interval = setInterval(() => {
      setWelcomeCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setShowWelcome(false);
          try { localStorage.setItem('sos-welcomed', '1'); } catch { /* */ }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [showWelcome]);

  const dismissWelcome = () => {
    setShowWelcome(false);
    try { localStorage.setItem('sos-welcomed', '1'); } catch { /* */ }
  };


  // Ages also available via /api/token-ages (Jupiter createdAt) — merge if screener omitted
  useEffect(() => {
    fetch('/api/token-ages')
      .then(r => r.json())
      .then((ages: Record<string, number>) => {
        if (!ages || !Object.keys(ages).length) return;
        setRows(prev => prev.map(row => ({
          ...row,
          createdAt: row.createdAt ?? ages[row.mint] ?? null,
        })));
      })
      .catch(() => { /* non-fatal */ });
  }, []);

  const toggleStar = useCallback((mint: string) => {
    setStarred(prev => {
      const next = new Set(prev);
      next.has(mint) ? next.delete(mint) : next.add(mint);
      localStorage.setItem('sos-starred', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const handleSignIn = async () => {
    if (!signInEmail || signInStatus === 'sending') return;
    setSignInStatus('sending');
    try {
      await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signInEmail }),
      });
      setSignInStatus('sent');
    } catch {
      setSignInStatus('idle');
    }
  };

  // One-shot screener bootstrap (tokens + prices) — replaces token-list + prices waterfall
  const fetchScreener = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    try {
      const res = await fetch('/api/screener', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`screener ${res.status}`);
      const data = await res.json() as {
        tokens: StockToken[];
        prices: Record<string, PriceEntry>;
        ages?: Record<string, number>;
      };
      const prices = data.prices || {};
      const ages = data.ages || {};
      const tokens = (data.tokens?.length ? data.tokens : ALL_TOKENS).filter(t => t.mint);
      setRows(prev => {
        const ageByMint = new Map(prev.map(r => [r.mint, r.createdAt] as const));
        return tokens.map(t => ({
          ...t,
          price: prices[t.mint]?.price ?? null,
          change24h: prices[t.mint]?.change24h ?? null,
          volume24h: prices[t.mint]?.volume24h ?? null,
          liquidity: prices[t.mint]?.liquidity ?? null,
          stockPrice: prices[t.mint]?.stockPrice ?? null,
          stockPriceLocal: prices[t.mint]?.stockPriceLocal ?? null,
          quoteCurrency: prices[t.mint]?.quoteCurrency ?? t.quoteCurrency,
          mcap: prices[t.mint]?.mcap ?? null,
          underlyingMcap: prices[t.mint]?.underlyingMcap ?? null,
          // Prefer fresh Jupiter ages; keep prior if missing
          createdAt: ages[t.mint] ?? ageByMint.get(t.mint) ?? null,
        }));
      });
      setLastUpdated(new Date());
    } catch (e) {
      console.error('[screener]', e);
      // Fallback: prices-only so static shell still hydrates
      try {
        const res = await fetch('/api/prices');
        const prices: Record<string, PriceEntry> = await res.json();
        setRows(prev => prev.map(row => ({
          ...row,
          price: prices[row.mint]?.price ?? row.price,
          change24h: prices[row.mint]?.change24h ?? row.change24h,
          volume24h: prices[row.mint]?.volume24h ?? row.volume24h,
          liquidity: prices[row.mint]?.liquidity ?? row.liquidity,
          stockPrice: prices[row.mint]?.stockPrice ?? row.stockPrice,
          stockPriceLocal: prices[row.mint]?.stockPriceLocal ?? row.stockPriceLocal,
          quoteCurrency: prices[row.mint]?.quoteCurrency ?? row.quoteCurrency,
          mcap: prices[row.mint]?.mcap ?? row.mcap,
          underlyingMcap: prices[row.mint]?.underlyingMcap ?? row.underlyingMcap,
        })));
        setLastUpdated(new Date());
      } catch (e2) {
        console.error(e2);
      }
    } finally {
      if (!opts?.silent) setLoading(false);
    }
  }, []);

  const fetchPrices = fetchScreener;

  useEffect(() => {
    void fetchScreener();
    const interval = setInterval(() => void fetchScreener({ silent: true }), 30000);
    return () => clearInterval(interval);
  }, [fetchScreener]);

  // SOL price — fetch once and refresh every 30s
  useEffect(() => {
    const fetchSol = async () => {
      try {
        const res = await fetch('/api/sol-price');
        const d = await res.json();
        const p = d?.usdPrice;
        if (p) setSolPrice(parseFloat(p));
      } catch { /* silent */ }
    };
    fetchSol();
    const iv = setInterval(fetchSol, 30000);
    return () => clearInterval(iv);
  }, []);

  // Deep links: ?t=TICKER | ?q=search | ?sector= | /token/TICKER when client-routed back
  useEffect(() => {
    if (rows.length === 0) return;
    const tParam = searchParams.get('t');
    const qParam = searchParams.get('q');
    const sectorParam = searchParams.get('sector');
    if (qParam) setSearch(qParam);
    // ?exchange=hkex (or ?market=hkex), case-insensitive; follows back/forward
    setMarketFilter(parseMarketParam(searchParams.get('exchange') ?? searchParams.get('market')));
    if (sectorParam) {
      // soft-filter via search if sector matches provider-like names; else leave in search
      setSearch(prev => prev || sectorParam);
    }
    if (tParam) {
      const mintParam = searchParams.get('mint');
      let row = mintParam
        ? rows.find(r => r.mint === mintParam)
        : undefined;
      if (!row) {
        row = rows.find(r => r.symbol.toLowerCase() === tParam.toLowerCase());
      }
      if (row) setSelectedToken(row);
    }
    // Browser back/forward for modal deep links
    const onPop = () => {
      const m = window.location.pathname.match(/^\/token\/([^/]+)/i);
      if (m) {
        const slug = decodeURIComponent(m[1]).toLowerCase();
        const row = rows.find(r => r.symbol.toLowerCase() === slug);
        setSelectedToken(row ?? null);
      } else {
        setSelectedToken(null);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [searchParams, rows]);

  // Keep ?q= in URL for shareable search (debounced via effect on search)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== '/') return;
    const url = new URL(window.location.href);
    if (search) url.searchParams.set('q', search);
    else url.searchParams.delete('q');
    // preserve other params except empty
    const next = url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '');
    window.history.replaceState(window.history.state, '', next);
  }, [search]);

  // Detect if status bar overflows → enable marquee
  useEffect(() => {
    const check = () => {
      const bar = statusBarRef.current;
      const inner = statusInnerRef.current;
      if (!bar || !inner) return;
      const overflows = inner.scrollWidth > bar.clientWidth;
      setTickerScrolling(overflows);
      if (overflows) {
        const duration = Math.max(20, inner.scrollWidth / 40);
        bar.style.setProperty('--ticker-duration', `${duration}s`);
        bar.style.setProperty('--ticker-offset', `-${inner.scrollWidth / 2}px`);
      }
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [rows, loading, solPrice]);

  // Status bar drag-to-scroll
  useEffect(() => {
    const bar = statusBarRef.current;
    if (!bar) return;
    let isDown = false, startX = 0, scrollLeft = 0;

    const pause = () => { bar.style.animationPlayState = 'paused'; if (statusInnerRef.current) statusInnerRef.current.style.animationPlayState = 'paused'; };
    const resume = () => { bar.style.animationPlayState = ''; if (statusInnerRef.current) statusInnerRef.current.style.animationPlayState = ''; };

    const onDown = (x: number) => { isDown = true; startX = x; scrollLeft = bar.scrollLeft; pause(); bar.style.cursor = 'grabbing'; };
    const onMove = (x: number) => { if (!isDown) return; bar.scrollLeft = scrollLeft - (x - startX); };
    const onUp = () => { isDown = false; bar.style.cursor = 'grab'; setTimeout(resume, 800); };

    const md = (e: MouseEvent) => onDown(e.pageX);
    const mm = (e: MouseEvent) => onMove(e.pageX);
    const mu = () => onUp();
    const td = (e: TouchEvent) => onDown(e.touches[0].pageX);
    const tm = (e: TouchEvent) => { onMove(e.touches[0].pageX); };
    const tu = () => onUp();

    bar.addEventListener('mousedown', md);
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
    bar.addEventListener('touchstart', td, { passive: true });
    bar.addEventListener('touchmove', tm, { passive: true });
    bar.addEventListener('touchend', tu);

    return () => {
      bar.removeEventListener('mousedown', md);
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      bar.removeEventListener('touchstart', td);
      bar.removeEventListener('touchmove', tm);
      bar.removeEventListener('touchend', tu);
    };
  }, []);

  const selectMarket = (next: ListingMarket | null) => {
    setMarketFilter(next);
    setPage(1);
    if (typeof window === 'undefined' || window.location.pathname !== '/') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('market');
    if (next) url.searchParams.set('exchange', next);
    else url.searchParams.delete('exchange');
    const qs = url.searchParams.toString();
    window.history.replaceState(window.history.state, '', url.pathname + (qs ? '?' + qs : ''));
  };

  const marketCounts = (() => {
    const c: Record<ListingMarket, number> = { us: 0, hkex: 0, europe: 0, korea: 0 };
    for (const r of rows) c[listingMarket(r.mint)] += 1;
    return c;
  })();

  const NOW_SEC = Date.now() / 1000;

  const sorted = [...rows]
    .filter(r => {
      const q = search.toLowerCase();
      const matchesSearch = r.name.toLowerCase().includes(q) ||
        r.symbol.toLowerCase().includes(q) ||
        (r.company || '').toLowerCase().includes(q) ||
        (r.venue || '').toLowerCase().includes(q);
      const matchesProvider = !providerFilter || (
        r.provider === providerFilter ||
        (providerFilter === 'Sunrise' && r.provider === 'Backpack') ||
        (providerFilter === 'Backpack' && r.provider === 'Sunrise')
      );
      let matchesAge = true;
      if (ageFilter && r.createdAt !== null) {
        const ageDays = (NOW_SEC - r.createdAt) / 86400;
        if (ageFilter === '7d') matchesAge = ageDays < 7;
        else if (ageFilter === '30d') matchesAge = ageDays < 30;
        else if (ageFilter === '90d') matchesAge = ageDays < 90;
        else if (ageFilter === '1y') matchesAge = ageDays < 365;
        else if (ageFilter === '1y+') matchesAge = ageDays >= 365;
      } else if (ageFilter) {
        // createdAt not loaded yet — don't filter out
        matchesAge = true;
      }
      const matchesMarket = !marketFilter || listingMarket(r.mint) === marketFilter;
      return matchesSearch && matchesProvider && matchesAge && matchesMarket;
    })
    .sort((a, b) => {
      // Starred always float to top
      const aStarred = starred.has(a.mint) ? 0 : 1;
      const bStarred = starred.has(b.mint) ? 0 : 1;
      if (aStarred !== bStarred) return aStarred - bStarred;

      // 24H % on thin books is noise — sink liq < $1k when sorting by change
      if (sortKey === 'change24h') {
        const aThin = (a.liquidity ?? 0) < MIN_LIQ_FOR_CHG;
        const bThin = (b.liquidity ?? 0) < MIN_LIQ_FOR_CHG;
        if (aThin !== bThin) return aThin ? 1 : -1;
      }

      // Then apply normal sort
      let av: string | number | null, bv: string | number | null;
      if (sortKey === 'name') { av = a.name; bv = b.name; }
      else if (sortKey === 'provider') { av = a.provider; bv = b.provider; }
      else if (sortKey === 'age') { av = a.createdAt; bv = b.createdAt; }
      else { av = a[sortKey]; bv = b[sortKey]; }
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv as string) : (bv as string).localeCompare(av);
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ArrowUpDown size={10} style={{ color: 'var(--text-dim)', opacity: 0.4 }} />;
    return sortDir === 'asc'
      ? <ArrowUp size={10} style={{ color: 'var(--amber)' }} />
      : <ArrowDown size={10} style={{ color: 'var(--amber)' }} />;
  }

  const xCount = rows.filter(r => r.provider === 'xStocks' && r.price !== null).length;
  const ondoCount = rows.filter(r => r.provider === 'Ondo' && r.price !== null).length;
  const preCount = rows.filter(r => r.provider === 'PreStocks' && r.price !== null).length;

  // Deduplicated underlying equity market cap (same company across providers)
  const totalMcap = (() => {
    const seen = new Set<string>();
    let total = 0;
    for (const r of rows) {
      const um = r.underlyingMcap;
      if (um === null || um === undefined) continue;
      const key = um.toFixed(0);
      if (!seen.has(key)) { seen.add(key); total += um; }
    }
    return total;
  })();

  const totalLiq = rows.reduce((s, r) => s + (r.liquidity ?? 0), 0);

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, button, input, select, textarea {
          font-family: var(--font-sans), "Space Grotesk", system-ui, sans-serif;
        }
        body { background: var(--bg); color: var(--text); }
        :root {
          --bg: #0a0a0a;
          --bg-secondary: #111111;
          --bg-tertiary: #1a1a1a;
          --border: #1e1e1e;
          --text: #e8e8e8;
          --text-dim: #888;
          --amber: #ffb000;
          --brand: #ffb000;
          --brand-end: #7f47dd;
          --brand-gradient: linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%);
          --green: #22c55e;
          --red: #ef4444;
          --blue: #4488ff;
        }
        .mono, .tbl td.num, .tbl th.num, .tm-mint-addr, code, .price, .chg, .hdr-stat-val {
          font-family: var(--font-mono), "JetBrains Mono", ui-monospace, monospace;
        }
        .brand-text {
          background: var(--brand-gradient);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
        }
        .brand-bg { background: var(--brand-gradient); color: #0a0a0a; }
        .brand-bar { background: var(--brand-gradient); height: 3px; width: 100%; }
        .tbl, .tbl th, .tbl td { font-variant-numeric: tabular-nums; }
        .tbl td:not(:first-child), .tbl .num {
          font-family: var(--font-mono), "JetBrains Mono", ui-monospace, monospace;
        }
        .tbl th {
          font-family: var(--font-sans), "Space Grotesk", system-ui, sans-serif;
          font-weight: 600;
          letter-spacing: 0.06em;
        }


        /* ── Header ── */
        .header {
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border);
          padding: 0 14px;
          height: 46px;
          display: flex;
          align-items: center;
          gap: 10px;
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .header-h1 {
          margin: 0;
          font-size: inherit;
          font-weight: inherit;
          letter-spacing: inherit;
          font-family: inherit;
          color: inherit;
          text-transform: uppercase;
        }
        .header-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .header-brand img {
          width: 28px;
          height: 28px;
          border-radius: 0;
          display: block;
        }
        .header-brand h1, .header-brand span {
          background: var(--brand-gradient);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 0.04em;
          font-family: var(--font-sans), "Space Grotesk", system-ui, sans-serif;
        }
        .header-search {
          flex: 1;
          position: relative;
          max-width: 320px;
          min-width: 0;
          margin-left: 12px;
          margin-right: 12px;
        }
        .header-right {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .header-pbs {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          opacity: 0.7;
          transition: opacity 0.15s;
        }
        .header-pbs:hover { opacity: 1; }
        .header-search .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-dim);
          pointer-events: none;
          z-index: 1;
        }
        .header-search input {
          width: 100%;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 10px 36px 10px 36px;
          color: var(--text);
          /* ≥16px prevents iOS Safari auto-zoom on focus */
          font-size: 16px;
          line-height: 1.25;
          outline: none;
          -webkit-appearance: none;
          appearance: none;
          touch-action: manipulation;
        }
        .header-search input:focus {
          border-color: rgba(255,176,0,0.45);
          box-shadow: 0 0 0 2px rgba(255,176,0,0.12);
        }
        .header-search input::placeholder { color: var(--text-dim); font-size: 15px; }
        .header-search .search-clear {
          position: absolute;
          right: 6px;
          top: 50%;
          transform: translateY(-50%);
          width: 32px;
          height: 32px;
          display: none;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: var(--text-dim);
          cursor: pointer;
          border-radius: 6px;
          padding: 0;
          -webkit-tap-highlight-color: transparent;
        }
        .header-search .search-clear:active { color: var(--amber); background: rgba(255,176,0,0.08); }
        .header-search.has-value .search-clear { display: flex; }
        .header-x-link { color: var(--text-dim); display: flex; align-items: center; flex-shrink: 0; transition: color 0.15s; }
        .header-x-link:hover { color: var(--amber); }
        .signin-btn { background: none; border: 1px solid #2a2a2a; color: var(--text-dim); font-family: inherit; font-size: 9px; letter-spacing: 2px; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex-shrink: 0; transition: all 0.15s; }
        .signin-btn:hover { border-color: var(--amber); color: var(--amber); }
        .star-btn { background: none; border: none; cursor: pointer; color: #333; padding: 2px; display: flex; align-items: center; transition: color 0.15s; flex-shrink: 0; }
        .star-btn:hover { color: var(--amber); }
        .star-btn.starred { color: var(--amber); }
        .star-btn-lg { padding: 4px; }
        .star-btn-lg svg { width: 16px; height: 16px; }

        /* ── Status bar ── */
        .status-bar {
          background: #0d0d0d;
          border-bottom: 1px solid var(--border);
          height: 30px;
          overflow: hidden;
          position: relative;
          user-select: none;
          font-size: 10px;
          letter-spacing: 0.5px;
        }
        .status-bar-track {
          display: flex;
          align-items: center;
          white-space: nowrap;
          height: 100%;
          animation: ticker-scroll 50s linear infinite;
          will-change: transform;
        }
        .status-bar-track:hover { animation-play-state: paused; }
        @keyframes ticker-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .sb-item { display: inline-flex; align-items: center; padding: 0 16px; gap: 6px; border-right: 1px solid #1e1e1e; height: 100%; }
        .sb-item-clickable { cursor: pointer; transition: background 0.15s; }
        .sb-item-clickable:hover { background: rgba(255,255,255,0.04); }
        .sb-item-active { background: rgba(255,165,0,0.08) !important; }
        .sb-item-active .sb-label { color: var(--amber); }
        .sb-label { color: #555; }
        .sb-value { color: var(--amber); font-weight: 600; }
        .sb-status-open { color: var(--green); }
        .sb-status-closed { color: var(--red); }
        .sb-market { gap: 0; }
        .sb-market-detail { color: #d2d2d2; font-size: 10px; }
        .sb-market-local { color: #8d8d8d; font-size: 10px; }
        @media (max-width: 640px) {
          .sb-market { padding-left: 10px; padding-right: 10px; }
        }
        .sb-stonk-open {
          color: #ccff00;
          text-decoration: none;
          letter-spacing: 1px;
          font-size: 10px;
          font-weight: 700;
        }
        .sb-stonk-open:hover { color: #e8ff66; }
        .refresh-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--text-dim);
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          flex-shrink: 0;
          margin-left: auto;
          padding: 2px 4px;
        }

        /* ── Exchange / region filter ── */
        .market-bar {
          padding: 7px 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          border-bottom: 1px solid var(--border);
          background: #0d0d0d;
        }
        .market-bar::-webkit-scrollbar { display: none; }
        .market-bar-label {
          font-size: 9px;
          color: var(--text-dim);
          letter-spacing: 1px;
          flex-shrink: 0;
        }
        .market-chip { flex-shrink: 0; }
        .market-chip-count { opacity: 0.65; font-weight: 500; margin-left: 2px; }
        .market-chip.active .market-chip-count { opacity: 0.9; }
        .market-bar-note {
          font-size: 9px;
          color: #666;
          letter-spacing: 0.3px;
          white-space: nowrap;
          margin-left: 6px;
        }

        /* ── Sort bar (mobile) ── */
        .sort-bar {
          padding: 7px 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          border-bottom: 1px solid var(--border);
          background: #0d0d0d;
        }
        .sort-bar::-webkit-scrollbar { display: none; }
        .sort-chip {
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 3px 9px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.5px;
          cursor: pointer;
          color: var(--text-dim);
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }
        .sort-chip.active {
          border-color: var(--amber);
          color: var(--amber);
          background: rgba(255,153,0,0.08);
        }

        /* ── Desktop table ── */
        .desktop-table { display: block; overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .mobile-cards { display: none; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th {
          padding: 7px 10px;
          color: var(--text-dim);
          font-size: 9px;
          letter-spacing: 1px;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
          border-bottom: 1px solid var(--border);
          font-weight: 600;
          background: #0d0d0d;
        }
        th:not(:first-child) { text-align: right; }
        th:first-child { text-align: left; }
        .th-inner { display: inline-flex; align-items: center; gap: 3px; }
        td { padding: 7px 10px; }
        tr { border-bottom: 1px solid #131313; transition: background 0.1s, box-shadow 0.1s; }
        tr.token-row { cursor: pointer; }
        tr.token-row:hover { background: rgba(255,176,0,0.06) !important; box-shadow: inset 2px 0 0 var(--amber); }
        tr.token-row:hover .token-name, .card:hover .token-name { color: var(--amber); }
        .token-link { color: inherit; text-decoration: none; }
        .token-link:hover .token-name, .token-link:focus-visible .token-name { text-decoration: underline; text-underline-offset: 2px; }
        .token-link:focus-visible { outline: 1px solid var(--amber); outline-offset: 2px; border-radius: 3px; }
        .tm-fullpage { font-size: 9px; letter-spacing: 2px; color: var(--amber); text-decoration: none; border: 1px solid rgba(255,176,0,0.4); border-radius: 4px; padding: 5px 8px; white-space: nowrap; }
        .tm-fullpage:hover { background: rgba(255,176,0,0.12); }
        tr.even { background: #0c0c0c; }
        .name-cell { display: flex; align-items: center; gap: 8px; }
        .token-name { font-weight: 600; color: var(--text); font-size: 12px; line-height: 1.2; }
        .token-symbol { font-size: 10px; color: var(--text-dim); line-height: 1.2; }
        .issuer-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-left: 6px;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 0.8px;
          border-radius: 999px;
          padding: 1px 6px;
          vertical-align: 1px;
          white-space: nowrap;
        }
        .issuer-badge-compact { font-size: 8px; padding: 0 5px; }
        .issuer-badge-lev {
          font-weight: 600;
          letter-spacing: 0.6px;
          opacity: 0.9;
          border-left: 1px solid currentColor;
          padding-left: 5px;
        }
        .tm-symbol .issuer-badge { font-size: 9px; padding: 2px 7px; }
        .text-right { text-align: right; }
        .price-val { font-weight: 600; color: var(--text); }
        .change-pos { color: var(--green); }
        .change-neg { color: var(--red); }
        .dim { color: var(--text-dim); font-size: 11px; }
        .buy-btn {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 3px 8px;
          color: var(--amber);
          font-size: 10px;
          font-weight: 700;
          text-decoration: none;
          letter-spacing: 1px;
          transition: background 0.1s;
        }
        .buy-btn:hover { background: rgba(255,153,0,0.1); border-color: rgba(255,153,0,0.3); }
        .buy-btn-xstocks { color: #00c2ff; }
        .buy-btn-xstocks:hover { background: rgba(0,194,255,0.08); border-color: rgba(0,194,255,0.3); }


        .partner-logo {
          width: 14px;
          height: 14px;
          object-fit: contain;
          flex-shrink: 0;
          display: block;
        }
        .partner-logo-sm { width: 12px; height: 12px; }
        .partner-logo-lg { width: 18px; height: 18px; }
        .buy-btn, .tm-buy-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0;
        }
        .buy-btn-icon {
          width: 30px;
          height: 30px;
          min-width: 30px;
          padding: 0 !important;
          border-radius: 8px;
        }
        .buy-btn-icon .partner-logo {
          width: 18px;
          height: 18px;
        }
        .tm-buy-btn-icon {
          width: 44px;
          height: 44px;
          min-width: 44px;
          padding: 0 !important;
          border-radius: 10px;
          flex: none !important;
        }
        .tm-buy-btn-icon .partner-logo {
          width: 24px;
          height: 24px;
        }
        .tm-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
        }
        .buy-btn-jup { color: #c7f284; }
        .buy-btn-jup:hover { background: rgba(199,242,132,0.08); border-color: rgba(199,242,132,0.35); }
        .buy-btn-backpack { color: #e33e3e; }
        .buy-btn-backpack:hover { background: rgba(227,62,62,0.08); border-color: rgba(227,62,62,0.35); }
        .tm-buy-btn-jup { /* primary stays brand */ }
        .tm-buy-btn-backpack { background: transparent; border: 1px solid rgba(227,62,62,0.45); color: #e33e3e; flex: none; padding: 10px 14px; }
        .tm-buy-btn-backpack:hover { background: rgba(227,62,62,0.08); opacity: 1; }
        .buy-btn-perps { height: 30px; padding: 0 8px; border-radius: 8px; color: var(--amber); border-color: rgba(255,176,0,0.35); font-family: var(--font-mono), "JetBrains Mono", monospace; font-size: 9px; letter-spacing: 1px; }
        .buy-btn-perps:hover { background: rgba(255,176,0,0.1); border-color: rgba(255,176,0,0.6); }
        .tm-buy-btn-perps { background: transparent; border: 1px solid rgba(255,176,0,0.5); color: var(--amber); flex: none; height: 44px; padding: 0 14px; border-radius: 10px; font-family: var(--font-mono), "JetBrains Mono", monospace; }
        .tm-buy-btn-perps:hover { background: rgba(255,176,0,0.1); opacity: 1; }
        .buy-btn-leap { color: #fffe95; }
        .buy-btn-leap:hover { background: rgba(255,254,149,0.08); border-color: rgba(255,254,149,0.35); }
        .tm-buy-btn-leap { background: transparent; border: 1px solid rgba(255,254,149,0.4); color: #fffe95; flex: none; padding: 10px 14px; }
        .tm-buy-btn-leap:hover { background: rgba(255,254,149,0.08); opacity: 1; }
        .buy-btn-sunrise { color: #e44710; }
        .buy-btn-sunrise:hover { background: rgba(228,71,16,0.08); border-color: rgba(228,71,16,0.35); }
        .tm-buy-btn-sunrise { background: transparent; border: 1px solid rgba(228,71,16,0.45); color: #e44710; flex: none; padding: 10px 14px; }
        .tm-buy-btn-sunrise:hover { background: rgba(228,71,16,0.08); opacity: 1; }


        /* ── Mobile cards ── */
        .card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 11px 13px;
          margin: 0 10px 8px;
          cursor: pointer;
          transition: border-color 0.1s;
        }
        .card:hover { border-color: rgba(255,176,0,0.45); }
        .card:active { background: #161616; }
        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 9px;
        }
        .card-left { display: flex; align-items: center; gap: 9px; }
        .card-price { font-size: 16px; font-weight: 700; color: var(--text); }
        .card-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .card-meta { display: flex; align-items: center; gap: 8px; }
        .card-vol { font-size: 10px; color: var(--text-dim); }

        /* ── Loading ── */
        .orb-live-banner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          height: 32px;
          font-size: 10px;
          letter-spacing: 1.5px;
          color: #888;
          border-bottom: 1px solid var(--border);
          background: rgba(10,10,10,0.9);
        }

        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes amber-pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
        .loading-cell {
          display: inline-block;
          width: 52px;
          height: 10px;
          border-radius: 3px;
          background: linear-gradient(90deg, #1a1a1a 25%, #252525 50%, #1a1a1a 75%);
          background-size: 200% auto;
          animation: shimmer 1.4s linear infinite;
          vertical-align: middle;
        }
        .brand-loader-dots span {
          animation: amber-pulse 1.2s ease-in-out infinite;
          color: var(--amber);
        }
        .brand-loader-dots span:nth-child(2) { animation-delay: 0.2s; }
        .brand-loader-dots span:nth-child(3) { animation-delay: 0.4s; }

        /* ── Token Modal ── */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 16px;
          backdrop-filter: blur(4px);
        }
        /* Welcome modal */
        .welcome-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
          padding: 24px;
          backdrop-filter: blur(6px);
          animation: fadeIn 0.25s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .welcome-modal {
          background: #111;
          border: 1px solid #2a1400;
          border-top: 3px solid var(--amber);
          border-radius: 12px;
          width: 100%;
          max-width: 480px;
          padding: 32px 28px 28px;
          animation: slideUp 0.25s ease;
          position: relative;
          box-shadow: 0 -10px 36px rgba(255, 176, 0, 0.12), 0 12px 40px rgba(127, 71, 221, 0.08);
        }
        .welcome-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #ffb000, #ff6a00 50%, #7f47dd);
          z-index: 2;
          pointer-events: none;
        }
        .welcome-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 36px 18px 0;
        }
        .welcome-bull {
          flex-shrink: 0;
          width: 52px;
          height: 36px;
          object-fit: contain;
          display: block;
        }
        .welcome-wordmark {
          font-family: var(--font-sans), "Space Grotesk", system-ui, sans-serif;
          font-weight: 700;
          font-size: 22px;
          letter-spacing: 0.2px;
          color: #fff;
          line-height: 1;
        }
        .welcome-wordmark span { color: #ffb000; }
        .welcome-open {
          background: linear-gradient(90deg, #ffb000, #ff6a00 50%, #7f47dd);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
        }
        @keyframes slideUp { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: translateY(0); } }
        .welcome-close {
          position: absolute;
          top: 14px; right: 14px;
          z-index: 3;
          background: #1a1a1a;
          border: 1px solid #2a2a2a;
          color: #555;
          border-radius: 6px;
          width: 28px; height: 28px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.15s;
        }
        .welcome-close:hover { border-color: var(--amber); color: var(--amber); }
        .welcome-headline {
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          line-height: 1.2;
          margin-bottom: 6px;
          letter-spacing: -0.5px;
        }
        .welcome-sub {
          font-size: 11px;
          color: var(--amber);
          letter-spacing: 3px;
          margin-bottom: 16px;
        }
        .welcome-body {
          font-size: 13px;
          color: #aaa;
          line-height: 1.7;
          margin-bottom: 24px;
        }
        .welcome-body strong { color: #ddd; }
        .welcome-cta {
          width: 100%;
          background: var(--amber);
          color: #000;
          border: none;
          border-radius: 8px;
          padding: 12px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          cursor: pointer;
          transition: all 0.15s;
          margin-bottom: 10px;
        }
        .welcome-cta:hover { background: #ffb020; }
        .welcome-note {
          font-size: 10px;
          color: #444;
          text-align: center;
          letter-spacing: 1px;
        }
        @media (max-width: 480px) {
          .welcome-modal { padding: 28px 20px 22px; }
          .welcome-brand { gap: 10px; margin-right: 32px; }
          .welcome-bull { width: 44px; height: 30px; }
          .welcome-wordmark { font-size: 18px; }
          .welcome-headline { font-size: 20px; }
        }
        .token-modal {
          background: #111;
          border: 1px solid #2a2a2a;
          border-radius: 10px;
          width: 100%;
          max-width: 420px;
          padding: 20px;
        }
        .tm-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }
        .tm-name { font-size: 15px; font-weight: 700; color: var(--text); }
        .tm-symbol { font-size: 11px; color: var(--text-dim); margin-top: 2px; }
        .tm-close {
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 6px;
          cursor: pointer;
          color: var(--text-dim);
          display: flex;
          align-items: center;
          transition: color 0.1s;
        }
        .tm-close:hover { color: var(--text); }
        .tm-price-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin-bottom: 20px;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--border);
        }
        .tm-price { font-size: 32px; font-weight: 900; color: var(--text); letter-spacing: -1px; }
        .tm-change {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
        }
        .tm-change.pos { color: var(--green); background: rgba(34,197,94,0.1); }
        .tm-change.neg { color: var(--red); background: rgba(239,68,68,0.1); }
        .tm-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          background: var(--border);
          border-radius: 6px;
          overflow: hidden;
          margin-bottom: 14px;
        }
        .tm-stat {
          background: var(--bg-tertiary);
          padding: 10px 12px;
        }
        .tm-stat-label {
          font-size: 9px;
          color: var(--text-dim);
          letter-spacing: 1.5px;
          margin-bottom: 4px;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .tm-stat-value { font-size: 14px; font-weight: 700; color: var(--text); }
        .tm-mint {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 10px;
          background: var(--bg-tertiary);
          border-radius: 6px;
          margin-bottom: 14px;
        }
        .tm-mint-label { font-size: 9px; color: var(--text-dim); letter-spacing: 1.5px; flex-shrink: 0; }
        .tm-mint-addr { font-size: 11px; color: var(--text-dim); font-family: monospace; }
        .tm-custody {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 8px;
          padding: 8px 10px;
          background: var(--bg-tertiary);
          border-radius: 6px;
          margin-bottom: 14px;
        }
        .tm-custody-text { font-size: 11px; color: var(--text-secondary, #ccc); }
        .tm-custody-source { font-size: 10px; color: var(--amber); text-decoration: none; letter-spacing: 0.04em; }
        .tm-custody-source:hover { text-decoration: underline; }
        .tm-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .tm-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px solid var(--border);
        }
        .tm-nav-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 10px 20px;
          color: var(--text);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
          cursor: pointer;
          transition: background 0.1s, border-color 0.1s, color 0.1s;
          flex: 1;
          justify-content: center;
        }
        .tm-nav-btn:hover {
          background: rgba(255,153,0,0.08);
          border-color: rgba(255,153,0,0.4);
          color: var(--amber);
        }
        .tm-nav-btn:active { background: rgba(255,153,0,0.15); }
        .tm-nav-count {
          font-size: 11px;
          color: var(--text-dim);
          letter-spacing: 1px;
          white-space: nowrap;
          min-width: 52px;
          text-align: center;
        }
        .tm-buy-btn {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: var(--amber);
          color: #000;
          border: none;
          border-radius: 6px;
          padding: 10px 14px;
          font-size: 11px;
          font-weight: 900;
          text-decoration: none;
          letter-spacing: 1px;
          cursor: pointer;
          transition: opacity 0.1s;
        }
        .tm-buy-btn:hover { opacity: 0.9; }
        .tm-buy-btn-secondary { background: transparent; border: 1px solid rgba(0,194,255,0.4); color: #00c2ff; flex: none; padding: 10px 14px; }
        .tm-buy-btn-secondary:hover { background: rgba(0,194,255,0.08); opacity: 1; }

        .tm-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 10px 12px;
          color: var(--text-dim);
          font-size: 10px;
          font-weight: 700;
          text-decoration: none;
          letter-spacing: 1px;
          transition: color 0.1s, border-color 0.1s;
        }
        .tm-link-btn:hover { color: var(--text); border-color: #444; }

        /* ── Footer ── */
        .footer {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          padding: 8px 16px 10px;
          font-size: 9px;
          color: #333;
          letter-spacing: 2px;
          border-top: 1px solid var(--border);
          background: var(--bg-secondary);
          z-index: 40;
        }
        .footer .site-credits {
          border-top: none;
          padding: 2px 0 4px;
          background: transparent;
          width: 100%;
        }
        .footer-meta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        main[data-sos-home] { padding-bottom: 92px; }
        @media (max-width: 640px) {
          main[data-sos-home] { padding-bottom: 200px; }
        }
        .footer-pbs { opacity: 0.55; transition: opacity 0.15s; display: flex; align-items: center; flex-shrink: 0; }
        .footer-pbs:hover { opacity: 1; }
        .footer-link { color: #444; text-decoration: none; letter-spacing: 2px; font-size: 9px; flex-shrink: 0; transition: color 0.15s; background: none; border: none; cursor: pointer; padding: 0; font-family: inherit; }
        .footer-link:hover { color: var(--amber); }
        .footer-gray {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          letter-spacing: 0.2px;
          color: #555;
          text-decoration: none;
          flex-shrink: 0;
          transition: color 0.15s;
        }
        .footer-gray strong { color: #888; font-weight: 600; }
        .footer-gray:hover,
        .footer-gray:hover strong { color: #ccc; }
        .footer-dot { color: #2a2a2a; font-size: 8px; user-select: none; }
        .footer-milysec {
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          opacity: 0.7;
          transition: opacity 0.15s;
          line-height: 0;
        }
        .footer-milysec:hover { opacity: 1; }
        .footer-milysec img {
          display: block;
          height: 22px;
          width: auto;
        }

        /* ── Responsive ── */
        @media (max-width: 640px) {
          .desktop-table { display: block; }
          .mobile-cards { display: none; }
          .header {
            height: auto;
            min-height: 52px;
            padding: 8px 10px;
            gap: 8px;
            flex-wrap: wrap;
          }
          .header-brand h1, .header-brand h1, .header-brand span { font-size: 11px; max-width: 42vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
          .header-pbs { display: none; }
          .header-search {
            order: 10;
            flex: 1 1 100%;
            max-width: none;
            width: 100%;
            margin: 0;
          }
          .header-right {
            margin-left: auto;
            order: 2;
          }
          .header-h1 {
          margin: 0;
          font-size: inherit;
          font-weight: inherit;
          letter-spacing: inherit;
          font-family: inherit;
          color: inherit;
          text-transform: uppercase;
        }
        .header-brand { order: 1; }
          .header-search input {
            font-size: 16px;
            padding: 12px 40px 12px 40px;
            border-radius: 10px;
            min-height: 48px;
          }
          .header-search .search-icon { left: 14px; width: 16px; height: 16px; }
          .header-search .search-clear { width: 40px; height: 40px; right: 4px; }
          .header-x-link { padding: 8px; }
          .signin-btn { padding: 8px 10px; font-size: 10px; min-height: 40px; }
        }
        @media (min-width: 641px) {
          .sort-bar { display: none; }
        }

        /* ── Spinning conic-gradient border ── */
        @property --angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes spin-border {
          to { --angle: 360deg; }
        }

        /* Shared spinning border setup */
        .token-modal,
        .welcome-modal,
        .card,
        .header,
        .tm-stat {
          position: relative;
        }

        /* Spinning border pseudo-element */
        .token-modal::before,
        .welcome-modal::before,
        .card::before,
        .header::before,
        .tm-stat::before {
          content: '';
          position: absolute;
          inset: -1px;
          border-radius: inherit;
          padding: 1px;
          background: conic-gradient(from var(--angle, 0deg), var(--amber), #1a1a1a, var(--amber));
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          animation: spin-border 3s linear infinite;
          pointer-events: none;
          z-index: 1;
        }

        /* Glow layer */
        .token-modal::after,
        .welcome-modal::after,
        .card::after,
        .header::after {
          content: '';
          position: absolute;
          inset: -1px;
          border-radius: inherit;
          background: conic-gradient(from var(--angle, 0deg), transparent 60%, rgba(255,153,0,0.15), transparent 40%);
          animation: spin-border 3s linear infinite;
          filter: blur(12px);
          z-index: -1;
          pointer-events: none;
        }

        /* Slower spin for mobile cards */
        .card::before { animation-duration: 5s; }
        .card::after { animation-duration: 5s; }

        /* Header: bottom glow only */
        .header::before {
          inset: auto -1px -1px -1px;
          height: 2px;
          border-radius: 0;
          padding: 0;
          -webkit-mask: none;
          mask: none;
        }
        .header::after {
          inset: auto -1px -2px -1px;
          height: 6px;
          border-radius: 0;
        }

        /* Subtler border for stat cells */
        .tm-stat::before {
          opacity: 0.5;
          animation-duration: 4s;
        }

        /* Remove the static top border from welcome modal (replaced by spinning border) */
        .welcome-modal { border-top: none; }

      `}</style>

      <main data-sos-home style={{ minHeight: "100vh", background: "var(--bg)" }}>
        {/* Visually hidden H1 for SEO / heading order */}
        
        {/* Header */}
        <div className="brand-bar" aria-hidden="true" />
        <header className="header">
          <div className="header-brand">
            <img src="/logo-mark.png" alt="" width={28} height={28} fetchPriority="high" />
            <h1 className="header-h1">Stocks on Solana</h1>
          </div>
          <div className={`header-search${search ? ' has-value' : ''}`}>
            <Search size={16} className="search-icon" aria-hidden />
            <input
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Search stocks..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              aria-label="Search stocks"
            />
            {search ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => { setSearch(''); setPage(1); }}
              >
                <X size={16} />
              </button>
            ) : null}
          </div>
          <div className="header-right">
            <a href="/compare" className="header-pbs" style={{ textDecoration: 'none', letterSpacing: 1.5, fontSize: 10 }}>COMPARE</a>
            <a href="https://x.com/stocksonsolana" target="_blank" rel="noopener noreferrer" className="header-x-link" aria-label="Follow on X">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1 }}>{user.email.split('@')[0].toUpperCase()}</span>
                <button className="signin-btn" onClick={handleLogout} title="Sign out" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <LogOut size={10} />
                </button>
              </div>
            ) : (
              <button className="signin-btn" onClick={() => setShowSignIn(true)}>SIGN IN</button>
            )}
          </div>
        </header>
        <ShareButtons url={SITE_URL} title={SITE_TITLE} variant="home" />

        {/* Welcome Modal — first-time visitors */}
        {showWelcome && (
          <div className="welcome-overlay" onClick={e => { if (e.target === e.currentTarget) dismissWelcome(); }}>
            <div className="welcome-modal">
              <div className="welcome-accent" aria-hidden="true" />
              <button className="welcome-close" onClick={dismissWelcome} aria-label="Close">✕</button>
              <div className="welcome-brand">
                <img src="/logo.svg" alt="" className="welcome-bull" width={52} height={36} />
                <div className="welcome-wordmark">Stocks<span>On</span>Solana</div>
              </div>
              <div className="welcome-sub">TOKENIZED EQUITY · SOLANA</div>
              <div className="welcome-headline">Stock market closed.<br />Stonk market <span className="welcome-open">open.</span></div>
              <div className="welcome-body">
                <strong>NYSE sleeps. Solana does not.</strong><br />
                Buy Apple at 3am. Trade Tesla on a Sunday. No brokerage. No waiting for the bell.<br /><br />
                This screener tracks every tokenized stock on Solana. Stonks live at <a href="https://stonkscreener.com" target="_blank" rel="noopener noreferrer" style={{color:'#ccff00'}}>stonkscreener.com</a>.
              </div>
              <button className="welcome-cta" onClick={dismissWelcome}>
                EXPLORE THE SCREENER →
              </button>
              <div className="welcome-note">NO WALLET REQUIRED TO BROWSE · CLOSES IN {welcomeCountdown}s</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 14px', marginTop: 18, fontSize: 10, letterSpacing: 1.5 }}>
                <a href="/compare" style={{ color: '#888', textDecoration: 'none', marginRight: 12 }}>COMPARE</a><a href="/markets" style={{ color: '#888', textDecoration: 'none', marginRight: 12 }}>MARKETS</a><a href="/exchanges" style={{ color: '#888', textDecoration: 'none', marginRight: 12 }}>EXCHANGES</a><a href="/premium" style={{ color: '#888', textDecoration: 'none', marginRight: 12 }}>PREMIUM</a><a href="/collateral" style={{ color: '#888', textDecoration: 'none', marginRight: 12 }}>COLLATERAL</a><a href="/brand" style={{ color: '#666', textDecoration: 'none' }}>BRAND</a>
                <a href="/press" style={{ color: '#666', textDecoration: 'none' }}>PRESS</a>
                <button type="button" onClick={() => { dismissWelcome(); setShowPartners(true); }} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontFamily: 'inherit', fontSize: 10, letterSpacing: 1.5, padding: 0 }}>PARTNERS</button>
                <button type="button" onClick={() => { dismissWelcome(); setShowPrivacy(true); }} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontFamily: 'inherit', fontSize: 10, letterSpacing: 1.5, padding: 0 }}>PRIVACY</button>
                <button type="button" onClick={() => { dismissWelcome(); setShowTerms(true); }} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontFamily: 'inherit', fontSize: 10, letterSpacing: 1.5, padding: 0 }}>TERMS</button>
              </div>
            </div>
          </div>
        )}

        {/* Privacy Popover */}
        {showPrivacy && (
          <div className="welcome-overlay" onClick={e => { if (e.target === e.currentTarget) setShowPrivacy(false); }}>
            <div className="welcome-modal" style={{ maxWidth: 600, maxHeight: '80vh', overflowY: 'auto' }}>
              <button className="welcome-close" onClick={() => setShowPrivacy(false)}>✕</button>
              <div className="welcome-sub">LEGAL</div>
              <div className="welcome-headline" style={{ fontSize: 18 }}>Privacy Policy</div>
              <div style={{ color: '#555', fontSize: 10, letterSpacing: 2, marginBottom: 24 }}>Last updated: February 28, 2026</div>
              {[
                { t: '1. Information We Collect', b: 'We collect: email address (when you sign in), usage data via Google Analytics, and wallet address if you connect one (optional). We do not collect passwords, financial information, or sensitive personal data.' },
                { t: '2. How We Use Your Information', b: 'To provide and improve the service, send product updates (if opted in), authenticate your session, and understand how the site is used.' },
                { t: '3. Data Sharing', b: 'We do not sell your personal data. We share data only with: Google Analytics (usage data), authentication providers, and hosting infrastructure. All third parties are bound by their own privacy policies.' },
                { t: '4. Cookies', b: 'We use minimal cookies for authentication sessions and analytics. You can disable cookies in your browser, though some features may not function correctly.' },
                { t: '5. Data Retention', b: 'We retain your email address for as long as your account is active or until you request deletion. Analytics data is retained for 26 months per Google Analytics defaults.' },
                { t: '6. Your Rights', b: 'You may request access to, correction of, or deletion of your personal data at any time by emailing privacy@stocksonsolana.com.' },
                { t: '7. Security', b: 'We use industry-standard security practices including HTTPS, secure authentication tokens, and access controls. No system is 100% secure — use the platform at your own risk.' },
                { t: '8. Contact', b: 'Questions? Email privacy@stocksonsolana.com' },
              ].map(({ t, b }) => (
                <div key={t} style={{ marginBottom: 20 }}>
                  <div style={{ color: '#ffb000', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>{t}</div>
                  <div style={{ color: '#888', fontSize: 12, lineHeight: 1.8 }}>{b}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Terms Popover */}
        {showTerms && (
          <div className="welcome-overlay" onClick={e => { if (e.target === e.currentTarget) setShowTerms(false); }}>
            <div className="welcome-modal" style={{ maxWidth: 600, maxHeight: '80vh', overflowY: 'auto' }}>
              <button className="welcome-close" onClick={() => setShowTerms(false)}>✕</button>
              <div className="welcome-sub">LEGAL</div>
              <div className="welcome-headline" style={{ fontSize: 18 }}>Terms of Service</div>
              <div style={{ color: '#555', fontSize: 10, letterSpacing: 2, marginBottom: 24 }}>Last updated: February 28, 2026</div>
              {[
                { t: '1. Acceptance', b: 'By accessing or using Stocks on Solana ("the Service"), you agree to these Terms. If you do not agree, do not use the Service.' },
                { t: '2. Not Financial Advice', b: 'Stocks on Solana is an informational tool only. Nothing on this site constitutes financial, investment, legal, or tax advice. All data is provided for informational purposes only. Do your own research. Tokenized assets carry significant risks including smart contract risk, liquidity risk, regulatory risk, and total loss of funds.' },
                { t: '3. Eligibility', b: 'You must be of legal age in your jurisdiction to use this service. You are responsible for compliance with all local laws and regulations.' },
                { t: '4. Data Accuracy', b: 'Price and market data is sourced from third-party providers and may be delayed or inaccurate. We make no warranties about the accuracy, completeness, or timeliness of any data.' },
                { t: '5. Prohibited Use', b: 'You may not use this service to violate any laws, infringe on intellectual property, distribute malware, or engage in market manipulation.' },
                { t: '6. Limitation of Liability', b: 'To the maximum extent permitted by law, Stocks on Solana shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.' },
                { t: '7. Changes', b: 'We may update these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.' },
                { t: '8. Contact', b: 'Questions? Email hello@stocksonsolana.com' },
              ].map(({ t, b }) => (
                <div key={t} style={{ marginBottom: 20 }}>
                  <div style={{ color: '#ffb000', fontSize: 11, letterSpacing: 2, marginBottom: 6 }}>{t}</div>
                  <div style={{ color: '#888', fontSize: 12, lineHeight: 1.8 }}>{b}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Partners Popover */}
        {showPartners && (
          <div className="welcome-overlay" onClick={e => { if (e.target === e.currentTarget) setShowPartners(false); }}>
            <div className="welcome-modal" style={{ maxWidth: 520 }}>
              <button className="welcome-close" onClick={() => setShowPartners(false)}>✕</button>
              <div className="welcome-sub">ECOSYSTEM</div>
              <div className="welcome-headline" style={{ fontSize: 18 }}>Partners</div>
              <div style={{ color: '#555', fontSize: 11, letterSpacing: 1, marginBottom: 24 }}>The ecosystem powering Stocks on Solana.</div>
              {[
                { name: 'StonkScreener', desc: 'Live Solana stonk screener — charts, wallets, and launches.', url: 'https://stonkscreener.com', color: '#ccff00', logo: '/partners/stonkscreener.png' },
                { name: 'Jupiter', desc: 'The leading DEX aggregator on Solana. All buy orders route through Jupiter for best execution.', url: 'https://jup.ag/?ref=yfgv2ibxy07v', logo: '/partners/jupiter.png' },
                { name: 'xStocks', desc: 'Tokenized equities on Solana — trade stocks including Apple, Tesla, NVIDIA and more with instant settlement.', url: getXStocksPointsUrl(), color: '#00c2ff', logo: '/partners/xstocks.png' },
                { name: 'Backpack', desc: 'Regulated exchange + Sunrise tokenized equities — redeemable 1:1 shares on Solana.', url: 'https://backpack.exchange/signup?referral=downunder', color: '#e33e3e', logo: '/partners/backpack.png' },
                { name: 'Leap', desc: 'The Solana Labs trading app for high performance. Join with our invite link.', url: LEAP_REFERRAL_URL, color: '#fffe95', logo: '/partners/leap.png', sponsored: true },
                { name: 'Sunrise', desc: 'Solana trading app for Backpack Securities tokenized stocks. Swap the canonical mint.', url: getSunriseHomeUrl(), color: '#e44710', logo: '/partners/sunrise.png' },
                { name: 'Ondo', desc: 'Tokenized stocks and funds on Solana via Ondo Global Markets.', url: 'https://ondo.finance', color: '#6c5ce7', logo: '/partners/ondo.png' },
                { name: 'PreStocks', desc: 'Pre-IPO tokenized equity exposure on Solana.', url: 'https://prestocks.com', color: '#a855f7', logo: '/partners/prestocks.png' },
                { name: 'Solana', desc: 'The high-performance blockchain powering tokenized equities with sub-second finality and near-zero fees.', url: 'https://solana.com' },
              ].map(p => (
                <a key={p.name} href={p.url} target="_blank" rel={'sponsored' in p && p.sponsored ? 'noopener sponsored' : 'noopener noreferrer'}
                  style={{ display: 'flex', gap: 14, alignItems: 'flex-start', background: '#0d0d0d', border: '1px solid #1e1e1e', borderRadius: 8, padding: '16px 20px', textDecoration: 'none', marginBottom: 10, transition: 'border-color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#ffb000')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#1e1e1e')}
                >
                  {'logo' in p && p.logo ? (
                    <img src={p.logo} alt="" width={28} height={28} style={{ objectFit: 'contain', flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <div style={{ width: 28, height: 28, flexShrink: 0 }} />
                  )}
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: (p as any).color || '#ffb000', letterSpacing: 2, marginBottom: 6 }}>{p.name} ↗</div>
                    <div style={{ fontSize: 11, color: '#666', lineHeight: 1.7 }}>{p.desc}</div>
                  </div>
                </a>
              ))}
              <div style={{ marginTop: 16, padding: '14px', border: '1px dashed #2a2a2a', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: '#555', letterSpacing: 1, marginBottom: 8 }}>BECOME A PARTNER</div>
                <a href="mailto:hello@stocksonsolana.com" style={{ fontSize: 11, color: '#ffb000', letterSpacing: 2, textDecoration: 'none' }}>hello@stocksonsolana.com →</a>
              </div>
            </div>
          </div>
        )}

        {/* Sign In Modal */}
        {showSignIn && (
          <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) { setShowSignIn(false); setSignInStatus('idle'); setSignInEmail(''); } }}>
            <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 8, padding: 32, width: '100%', maxWidth: 400, position: 'relative' }}>
              <button onClick={() => { setShowSignIn(false); setSignInStatus('idle'); setSignInEmail(''); }} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 18 }}>✕</button>
              <div style={{ color: '#ffb000', fontSize: 13, letterSpacing: 3, fontWeight: 700, marginBottom: 8 }}>SIGN IN</div>
              <div style={{ color: '#555', fontSize: 11, letterSpacing: 1, marginBottom: 24 }}>Get a magic link sent to your email</div>
              {signInStatus === 'sent' ? (
                <div style={{ color: '#00c864', fontSize: 13, letterSpacing: 1, textAlign: 'center', padding: '16px 0' }}>
                  ✓ CHECK YOUR EMAIL
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={signInEmail}
                    onChange={e => setSignInEmail(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSignIn()}
                    style={{ width: '100%', boxSizing: 'border-box', background: '#0a0a0a', border: '1px solid #2a2a2a', borderRadius: 4, padding: '10px 12px', color: '#ccc', fontFamily: 'inherit', fontSize: 16, outline: 'none' }}
                  />
                  <button onClick={handleSignIn} disabled={signInStatus === 'sending'} style={{ width: '100%', background: 'linear-gradient(135deg, #f8f700 0%, #fbae17 45%, #7f47dd 100%)', color: '#0a0a0a', border: 'none', borderRadius: 6, padding: '12px', fontFamily: 'inherit', fontSize: 12, fontWeight: 700, letterSpacing: 1, cursor: 'pointer' }}>
                    {signInStatus === 'sending' ? '...' : 'SEND MAGIC LINK'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Status bar */}
        <div className="status-bar" ref={statusBarRef}>
          {(() => {
            const items = (
              <>
                <span className={`sb-item sb-item-clickable${providerFilter === null ? ' sb-item-active' : ''}`} onClick={() => setProviderFilter(null)} title="Show all"><span className="sb-label">STOCKS</span><span className="sb-value">{rows.length}</span></span>
                <MarketStatusItem venue="NYSE" />
                <MarketStatusItem venue="LSE" />
                <span className="sb-item">
                  <a href="https://stonkscreener.com" target="_blank" rel="noopener noreferrer" className="sb-stonk-open" title="Stonk market is always open">
                    ● STONK OPEN
                  </a>
                </span>
                <span className={`sb-item sb-item-clickable${providerFilter === 'xStocks' ? ' sb-item-active' : ''}`} onClick={() => setProviderFilter(p => p === 'xStocks' ? null : 'xStocks')} title="Filter xStocks"><span className="sb-label">XSTOCKS</span><span className="sb-value">{rows.filter(r => r.provider === 'xStocks').length}</span><a href={getXStocksPointsUrl()} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} title="Trade on xStocks" style={{color:'inherit',opacity:0.9,lineHeight:1,display:'flex',alignItems:'center'}}><img src="/partners/xstocks.png" alt="" className="partner-logo partner-logo-sm" style={{marginLeft:4}} /></a></span>
                <span className={`sb-item sb-item-clickable${providerFilter === 'Ondo' ? ' sb-item-active' : ''}`} onClick={() => setProviderFilter(p => p === 'Ondo' ? null : 'Ondo')} title="Filter Ondo"><span className="sb-label">ONDO</span><span className="sb-value">{rows.filter(r => r.provider === 'Ondo').length}</span></span>
                <span className={`sb-item sb-item-clickable${providerFilter === 'PreStocks' ? ' sb-item-active' : ''}`} onClick={() => setProviderFilter(p => p === 'PreStocks' ? null : 'PreStocks')} title="Filter PreStocks"><span className="sb-label">PRESTOCKS</span><span className="sb-value">{rows.filter(r => r.provider === 'PreStocks').length}</span></span>
                <span className={`sb-item sb-item-clickable${providerFilter === 'Sunrise' ? ' sb-item-active' : ''}`} onClick={() => setProviderFilter(p => p === 'Sunrise' ? null : 'Sunrise')} title="Filter Sunrise (Backpack Securities)"><span className="sb-label" style={{color:'#e44710'}}>SUNRISE</span><span className="sb-value">{rows.filter(r => r.provider === 'Sunrise' || r.provider === 'Backpack').length}</span><a href={getSunriseHomeUrl()} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} title="Trade on Sunrise" style={{color:'#e44710',opacity:0.85,lineHeight:1,display:'flex',alignItems:'center'}}><img src="/partners/sunrise.png" alt="" className="partner-logo partner-logo-sm" style={{marginLeft:4}} /></a></span>
                <span className={`sb-item sb-item-clickable${providerFilter === 'Securitize' ? ' sb-item-active' : ''}`} onClick={() => setProviderFilter(p => p === 'Securitize' ? null : 'Securitize')} title="Filter Securitize"><span className="sb-label" style={{color:'#4f8cff'}}>SECURITIZE</span><span className="sb-value">{rows.filter(r => r.provider === 'Securitize').length}</span><a href="https://stocks.securitize.io/" target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} title="Trade on Securitize" style={{color:'#4f8cff',opacity:0.9,lineHeight:1,display:'flex',alignItems:'center'}}><img src="/partners/securitize.png" alt="" className="partner-logo partner-logo-sm" style={{marginLeft:4}} /></a></span>
                {(['Shift', 'Tessera', 'Superstate'] as const).map((issuer) => {
                  const n = rows.filter(r => r.provider === issuer).length;
                  if (n === 0) return null;
                  const color = ISSUER_COLOR[issuer];
                  return (
                    <span
                      key={issuer}
                      className={`sb-item sb-item-clickable${providerFilter === issuer ? ' sb-item-active' : ''}`}
                      onClick={() => setProviderFilter(p => p === issuer ? null : issuer)}
                      title={`Filter ${issuer}`}
                    >
                      <span className="sb-label" style={{ color }}>{issuer.toUpperCase()}</span>
                      <span className="sb-value">{n}</span>
                      <a
                        href={ISSUER_HOME[issuer]}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        title={`Open ${issuer}`}
                        style={{ color, opacity: 0.85, fontSize: 9, letterSpacing: 0.5, textDecoration: 'none' }}
                      >↗</a>
                    </span>
                  );
                })}
                <span className="sb-item" style={{gap:4}}>
                  <span className="sb-label">AGE:</span>
                  {([['7d', '<7D'], ['30d', '<30D'], ['90d', '<90D'], ['1y', '<1Y'], ['1y+', '1Y+']] as [AgeFilter, string][]).map(([key, label]) => (
                    <span key={key!}
                      className={`sb-item-clickable${ageFilter === key ? ' sb-item-active' : ''}`}
                      onClick={() => setAgeFilter(a => a === key ? null : key)}
                      style={{padding:'0 6px',height:'100%',display:'inline-flex',alignItems:'center',fontSize:9,letterSpacing:0.5,cursor:'pointer',color:ageFilter===key?'var(--amber)':'#555',borderRight:'none'}}
                    >{label}</span>
                  ))}
                </span>
                {totalMcap > 0 && <span className="sb-item"><span className="sb-label">MCAP</span><span className="sb-value">{fmtVol(totalMcap)}</span></span>}
                {totalLiq > 0 && <span className="sb-item"><span className="sb-label">LIQUIDITY</span><span className="sb-value">{fmtVol(totalLiq)}</span></span>}
                {solPrice && <span className="sb-item"><span className="sb-label">SOL</span><span className="sb-value">${solPrice.toFixed(2)}</span></span>}
                <span className="sb-item">
                  <button onClick={() => void fetchPrices()} style={{background:'none',border:'none',cursor:'pointer',color:'#555',fontFamily:'inherit',fontSize:9,letterSpacing:1,display:'flex',alignItems:'center',gap:5,padding:0}} title="Refresh prices">
                    {loading ? <LoadingOrb state="working" size={20} /> : <RefreshCw size={9} />}
                    REFRESH
                  </button>
                </span>
              </>
            );
            return (
              <div className="status-bar-track" ref={statusInnerRef}>
                {items}{items}
              </div>
            );
          })()}
        </div>

        {loading && rows.length > 0 && (
          <div className="orb-live-banner" aria-live="polite">
            <LoadingOrb state="solving" size={20} />
            <span>Updating marks…</span>
          </div>
        )}
        {/* Initial load — thinking orbs (https://orbs.jakubantalik.com) */}
        {rows.length === 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '52vh', flexDirection: 'column', gap: 8 }}>
            <LoadingOrb state="searching" size={64} label="Scanning Solana stocks" />
          </div>
        )}

        {/* Exchange / region filter */}
        {rows.length > 0 && (
          <div className="market-bar" role="group" aria-label="Filter by exchange or region">
            <span className="market-bar-label">MARKET:</span>
            {MARKET_PILLS.map(([key, label]) => {
              const active = marketFilter === key;
              const count = key === null ? rows.length : marketCounts[key];
              return (
                <button
                  key={label}
                  type="button"
                  className={'sort-chip market-chip' + (active ? ' active' : '')}
                  aria-pressed={active}
                  onClick={() => selectMarket(active && key !== null ? null : key)}
                  title={key === 'hkex' ? 'Hong Kong (HKEX) listed shares' : key === 'europe' ? 'London, Xetra, Euronext, Borsa Italiana, Madrid and other European listings' : key === 'korea' ? 'Korea Exchange (KRX) listed shares' : key === 'us' ? 'US listings, including US-listed ADRs and ETFs' : 'All markets'}
                >
                  {label} <span className="market-chip-count">{count}</span>
                </button>
              );
            })}
            {marketFilter && marketFilter !== 'us' && (
              <span className="market-bar-note">
                {marketFilter === 'hkex' ? 'HKEX-listed shares · US-listed China ADRs (BABA, JD, BIDU…) stay under US' : marketFilter === 'europe' ? 'European listings · US-listed ADRs stay under US' : 'KRX-listed shares · US-listed Korea ADRs stay under US'}
              </span>
            )}
          </div>
        )}

        {/* Sort bar (mobile) */}
        <div className="sort-bar">
          <span style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1, flexShrink: 0 }}>SORT:</span>
          {([['name', 'NAME'], ['price', 'PRICE'], ['change24h', '24H'], ['volume24h', 'VOL'], ['age', 'AGE']] as [SortKey, string][]).map(([key, label]) => (
            <button key={key} className={`sort-chip ${sortKey === key ? 'active' : ''}`} onClick={() => toggleSort(key)}>
              {label}
              {sortKey === key && (sortDir === 'asc' ? <ArrowUp size={9} /> : <ArrowDown size={9} />)}
            </button>
          ))}
          <span style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: 1, flexShrink: 0, marginLeft: 4 }}>AGE:</span>
          {([['7d', '< 7D'], ['30d', '< 30D'], ['90d', '< 90D'], ['1y', '< 1Y'], ['1y+', '1Y+']] as [AgeFilter, string][]).map(([key, label]) => (
            <button key={key!} className={`sort-chip ${ageFilter === key ? 'active' : ''}`} onClick={() => setAgeFilter(a => a === key ? null : key)}>
              {label}
            </button>
          ))}
        </div>

        {/* Desktop table */}
        <DesktopTable sorted={paged} SortIcon={SortIcon} toggleSort={toggleSort} starred={starred} toggleStar={toggleStar} />

        {/* Mobile cards */}
        <div className="mobile-cards">
          {paged.map(row => {
            const shown = displayPrice(row);
            const change = fmtChange(displayChange(row));
            return (
              <div key={row.mint} className="card" onClick={e => openTokenPage(e, row)}>
                <div className="card-top">
                  <Link href={getTokenPagePath(row)} prefetch={false} className="card-left token-link" title={`${row.name} (${row.symbol}) token page`}>
                    <TokenIcon symbol={row.symbol} mint={row.mint} size={28} />
                    <div>
                      <div className="token-name">{row.name}</div>
                      <div className="token-symbol">{row.symbol}{listingTag(row)} <IssuerBadge provider={row.provider} name={row.name} symbol={row.symbol} compact /></div>
                    </div>
                  </Link>
                  <div style={{ textAlign: 'right' }}>
                    <div className="card-price">
                      {shown.value !== null ? <span style={shown.stale ? { color: 'var(--text-dim)' } : undefined}>{formatShown(shown)}{shown.stale ? ' *' : ''}</span> : <span className="loading-cell" style={{ width: 70, height: 14 }} />}
                    </div>
                    {change ? (
                      <div style={{ fontSize: 11, marginTop: 2 }}>
                        <span className={change.positive ? 'change-pos' : 'change-neg'}>{change.value}</span>
                      </div>
                    ) : (
                      <div style={{ marginTop: 4 }}><span className="loading-cell" style={{ width: 44, height: 10 }} /></div>
                    )}
                  </div>
                </div>
                <div className="card-bottom">
                  <div className="card-meta">
                    {(() => {
                      const disc = discountPct(row);
                      const mark = underlyingMark(row);
                      if (disc == null && mark == null) return null;
                      return <span style={{ fontSize: 10, color: disc == null || Math.abs(disc) < 0.5 ? 'var(--text-dim)' : disc > 0 ? 'var(--green)' : 'var(--red)' }}>
                        {disc != null ? `${disc >= 0 ? '+' : ''}${disc.toFixed(2)}%` : mark}
                      </span>;
                    })()}
                    <span className="card-vol">{fmtVol(row.liquidity)} liq</span>
                  </div>
                  <span onClick={e => e.stopPropagation()} style={{display:'flex',gap:4}}>
                    <a
                      href={getJupiterTradeUrl(row)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-btn buy-btn-jup buy-btn-icon"
                      title="Trade on Jupiter"
                      aria-label="Trade on Jupiter"
                    >
                      <img src="/partners/jupiter.png" alt="" className="partner-logo" />
                    </a>
                    {getJupiterPerpsUrl(row) && (
                      <a
                        href={getJupiterPerpsUrl(row)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="buy-btn buy-btn-perps"
                        title="Leveraged perp on Jupiter Perps (Beta)"
                        aria-label="Trade perps on Jupiter"
                      >
                        PERPS
                      </a>
                    )}
                    <a
                      href={getStonkScreenerUrl(row)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-btn buy-btn-stonk buy-btn-icon"
                      title="Open on StonkScreener"
                      aria-label="Open on StonkScreener"
                    >
                      <img src="/partners/stonkscreener.png" alt="" className="partner-logo" />
                    </a>
                    {row.provider === 'xStocks' && (
                      <a
                        href={getXStocksTradeUrl(row) || getXStocksPointsUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="buy-btn buy-btn-xstocks buy-btn-icon"
                        title="Trade on xStocks"
                        aria-label="Trade on xStocks"
                      >
                        <img src="/partners/xstocks.png" alt="" className="partner-logo" />
                      </a>
                    )}
                    {getBackpackTradeUrl(row) && (
                      <a
                        href={getBackpackTradeUrl(row)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="buy-btn buy-btn-backpack buy-btn-icon"
                        title="Trade on Backpack"
                        aria-label="Trade on Backpack"
                      >
                        <img src="/partners/backpack.png" alt="" className="partner-logo" />
                      </a>
                    )}
                    {getSunriseTradeUrl(row) && (
                      <a
                        href={getSunriseTradeUrl(row)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="buy-btn buy-btn-sunrise buy-btn-icon"
                        title="Trade on Sunrise"
                        aria-label="Trade on Sunrise"
                      >
                        <img src="/partners/sunrise.png" alt="" className="partner-logo" />
                      </a>
                    )}
                    <a
                      href={LEAP_REFERRAL_URL}
                      target="_blank"
                      rel="noopener sponsored"
                      className="buy-btn buy-btn-leap buy-btn-icon"
                      title="Trade on Leap"
                      aria-label="Trade on Leap"
                    >
                      <img src="/partners/leap.png" alt="" className="partner-logo" />
                    </a>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 0 8px', fontFamily: 'inherit', fontSize: 10, letterSpacing: 1 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ background: 'none', border: '1px solid #2a2a2a', color: page === 1 ? '#333' : '#888', fontFamily: 'inherit', fontSize: 10, letterSpacing: 1, padding: '4px 10px', borderRadius: 3, cursor: page === 1 ? 'default' : 'pointer' }}>PREV</button>
            <span style={{ color: '#555' }}>{page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ background: 'none', border: '1px solid #2a2a2a', color: page === totalPages ? '#333' : '#888', fontFamily: 'inherit', fontSize: 10, letterSpacing: 1, padding: '4px 10px', borderRadius: 3, cursor: page === totalPages ? 'default' : 'pointer' }}>NEXT</button>
          </div>
        )}

        <footer className="footer">
          <CreditStrip />
          <div className="footer-meta">
            <a
              href="https://graysunderland.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-gray"
              aria-label="Design by Gray — opens graysunderland.com"
              title="Design by Gray Sunderland"
            >
              Design by <strong>Gray</strong>
            </a>
            <span className="footer-dot" aria-hidden>·</span>
            <a href="/compare" className="footer-link" title="Compare tokenized stocks across issuers">COMPARE</a>
            <span className="footer-dot" aria-hidden>·</span>
            <a href="/markets" className="footer-link">MARKETS</a>
            <span className="footer-dot" aria-hidden>·</span>
            <button
              type="button"
              onClick={() => { setShowWelcome(true); setWelcomeCountdown(8); }}
              className="footer-link"
              title="Info, legal & partners"
            >
              INFO
            </button>
          </div>
        </footer>

        {/* Token detail modal */}
        {selectedToken && (() => {
          const idx = sorted.findIndex(r => r.mint === selectedToken.mint);
          const prev = () => openToken(sorted[(idx - 1 + sorted.length) % sorted.length]);
          const next = () => openToken(sorted[(idx + 1) % sorted.length]);
          return (
            <TokenModal
              row={selectedToken}
              onClose={() => openToken(null)}
              onPrev={prev}
              onNext={next}
              index={idx}
              total={sorted.length}
              starred={starred}
              toggleStar={toggleStar}
            />
          );
        })()}
      </main>
    </>
  );
}

export default function Home() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Stocks on Solana',
      url: 'https://stocksonsolana.com',
      logo: 'https://stocksonsolana.com/logo.png',
      sameAs: ['https://x.com/StocksOnSolana'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Stocks on Solana',
      url: 'https://stocksonsolana.com',
      description:
        SITE_DESCRIPTION,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      about: {
        '@type': 'FinancialMarket',
        name: 'Tokenized Stock Market on Solana',
        description:
          '1,500+ xStocks, including 100 LSE listings quoted in GBP, plus Sunrise, Ondo, and PreStocks on Solana via Jupiter',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Stocks on Solana',
      url: 'https://stocksonsolana.com',
      description:
        SITE_DESCRIPTION,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://stocksonsolana.com/?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd, null, 0) }}
      />
      <Suspense fallback={null}>
        <HomeInner />
      </Suspense>
    </>
  );
}
